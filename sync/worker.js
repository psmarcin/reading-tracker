// Reading Tracker sync: one encrypted blob per anonymous id, stored in Workers KV (binding SYNC).
// The Worker only ever sees an id, a write token and ciphertext. No address, account or host name is written here:
// allowed web origins come from the ALLOWED_ORIGINS secret (comma separated).
const ID = /^[0-9a-f]{64}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MAX = 20 * 1024 * 1024; // KV allows 25 MiB per value
const YEAR = 365 * 86400; // latest copy: forgotten after a year without an upload
const KEEP = 8 * 86400; // day copy: 8 days, so 7 full days stay readable

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

function cors(req, env) {
  const origin = req.headers.get('Origin');
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const h = { Vary: 'Origin' };
  if (origin && allowed.includes(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'GET, PUT, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Authorization, Content-Type, If-Match, If-None-Match';
    h['Access-Control-Expose-Headers'] = 'ETag';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}

export default {
  async fetch(req, env) {
    const h = cors(req, env);
    const reply = (status, body = null, extra = {}) => new Response(body, { status, headers: { ...h, 'Cache-Control': 'no-store', ...extra } });
    if (req.method === 'OPTIONS') return reply(204);

    // GET /v/<id> latest copy; GET /d/<id>/<YYYY-MM-DD> a day copy; PUT /v/<id> upload
    const parts = new URL(req.url).pathname.split('/').filter(Boolean);
    const [kind, id, day] = parts;
    const okPath = (kind === 'v' && parts.length === 2) || (kind === 'd' && parts.length === 3 && DAY.test(day));
    if (!okPath || !ID.test(id)) return reply(400, 'Bad address');

    // each upload of an id gets the next number (n:<id>), sent as ETag; a missing counter (copies from before) reads as 0
    const tag = (n) => '"' + n + '"';
    const current = async () => Number(await env.SYNC.get('n:' + id)) || 0;

    if (req.method === 'GET') {
      const n = kind === 'v' ? await current() : null;
      if (n !== null && req.headers.get('If-None-Match') === tag(n)) return reply(304, null, { ETag: tag(n) });
      const bytes = await env.SYNC.get(kind === 'v' ? 'v:' + id : 'd:' + id + ':' + day, { type: 'arrayBuffer' });
      return bytes ? reply(200, bytes, { 'Content-Type': 'application/octet-stream', ...(n !== null ? { ETag: tag(n) } : {}) }) : reply(404, 'Not found');
    }

    if (req.method === 'PUT' && kind === 'v') {
      // upload rate limit per client IP, checked before any KV access; no binding (local tests) means no limit
      if (env.UPLOADS) {
        const { success } = await env.UPLOADS.limit({ key: req.headers.get('CF-Connecting-IP') || 'unknown' });
        if (!success) return reply(429, 'Too many uploads', { 'Retry-After': '60' });
      }
      const token = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
      if (!ID.test(token)) return reply(401, 'Missing write token');
      if (Number(req.headers.get('Content-Length')) > MAX) return reply(413, 'Too large');
      const body = await req.arrayBuffer();
      if (body.byteLength > MAX) return reply(413, 'Too large');
      if (body.byteLength === 0) return reply(400, 'Empty');
      // write protection by first use: the first token for an id is remembered, any other is refused
      const mine = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)));
      const known = await env.SYNC.get('t:' + id);
      if (known === null) await env.SYNC.put('t:' + id, mine); // ponytail: no lock, a simultaneous first write could race
      else if (known !== mine) return reply(403, 'Wrong write token');
      // a device names the version it started from; another device uploaded since: refuse, so newer data is never replaced
      // ponytail: KV has no compare-and-swap, so two uploads in the same instant could both pass; fine for one reader
      const n = await current(), want = req.headers.get('If-Match');
      if (want !== null && want !== tag(n)) return reply(412, 'Changed on another device', { ETag: tag(n) });
      await env.SYNC.put('v:' + id, body, { expirationTtl: YEAR });
      await env.SYNC.put('n:' + id, String(n + 1), { expirationTtl: YEAR });
      await env.SYNC.put('d:' + id + ':' + new Date().toISOString().slice(0, 10), body, { expirationTtl: KEEP });
      return reply(200, 'ok', { ETag: tag(n + 1) });
    }
    return reply(405, 'Method not allowed', { Allow: 'GET, PUT, OPTIONS' });
  },
};
