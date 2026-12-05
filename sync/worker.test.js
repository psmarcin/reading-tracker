import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';

// in-memory stand-in for a KV namespace; remembers the TTL each key was written with
const kv = () => {
  const m = new Map(), ttl = new Map();
  return {
    m, ttl,
    async get(k, o) { const v = m.get(k); if (v === undefined) return null; return o?.type === 'arrayBuffer' ? v.slice(0) : new TextDecoder().decode(v); },
    async put(k, v, o) { m.set(k, typeof v === 'string' ? new TextEncoder().encode(v).buffer : v.slice(0)); ttl.set(k, o?.expirationTtl); },
  };
};
const ID = 'a'.repeat(64), TOK = 'b'.repeat(64), TOK2 = 'c'.repeat(64), ORIGIN = 'https://reader.example';
const mk = () => ({ SYNC: kv(), ALLOWED_ORIGINS: ORIGIN + ', https://other.example' });
const call = (env, method, path, { token, body, origin, headers = {} } = {}) => worker.fetch(new Request('https://w.test' + path, {
  method, body, headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(origin ? { Origin: origin } : {}), ...headers },
}), env);
const bytes = (s) => new TextEncoder().encode(s);

test('11th upload in a minute gets 429 and stores nothing; reads unaffected', async () => {
  const env = mk();
  let n = 0;
  env.UPLOADS = { async limit() { return { success: ++n <= 10 }; } };
  for (let i = 0; i < 10; i++) assert.equal((await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('c' + i) })).status, 200);
  const r = await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('late') });
  assert.equal(r.status, 429);
  assert.equal(r.headers.get('Retry-After'), '60');
  const g = await call(env, 'GET', '/v/' + ID);
  assert.equal(g.status, 200);
  assert.equal(new TextDecoder().decode(await g.arrayBuffer()), 'c9');
  const fresh = mk();
  fresh.UPLOADS = { async limit() { return { success: false }; } };
  assert.equal((await call(fresh, 'PUT', '/v/' + ID, { token: TOK, body: bytes('x') })).status, 429);
  assert.equal(fresh.SYNC.m.size, 0);
});

test('unknown id reads 404', async () => {
  assert.equal((await call(mk(), 'GET', '/v/' + ID)).status, 404);
});

test('first write, then read returns the same bytes', async () => {
  const env = mk();
  assert.equal((await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('cipher') })).status, 200);
  const r = await call(env, 'GET', '/v/' + ID);
  assert.equal(r.status, 200);
  assert.equal(new TextDecoder().decode(await r.arrayBuffer()), 'cipher');
});

test('write needs a token, and the first token is the only one that works', async () => {
  const env = mk();
  assert.equal((await call(env, 'PUT', '/v/' + ID, { body: bytes('x') })).status, 401);
  assert.equal((await call(env, 'PUT', '/v/' + ID, { token: 'short', body: bytes('x') })).status, 401);
  await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('one') });
  assert.equal((await call(env, 'PUT', '/v/' + ID, { token: TOK2, body: bytes('two') })).status, 403);
  assert.equal(new TextDecoder().decode(await (await call(env, 'GET', '/v/' + ID)).arrayBuffer()), 'one');
  assert.equal((await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('three') })).status, 200);
  assert.equal(await env.SYNC.get('t:' + ID), [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes(TOK)))].map((b) => b.toString(16).padStart(2, '0')).join(''));
});

test('oversize 413, empty 400, bad id 400, bad method 405', async () => {
  const env = mk();
  assert.equal((await call(env, 'PUT', '/v/' + ID, { token: TOK, body: new Uint8Array(20 * 1024 * 1024 + 1) })).status, 413);
  assert.equal((await call(env, 'PUT', '/v/' + ID, { token: TOK, body: new Uint8Array(20 * 1024 * 1024) })).status, 200);
  assert.equal((await call(env, 'PUT', '/v/' + ID, { token: TOK, body: new Uint8Array(0) })).status, 400);
  for (const p of ['/v/abc', '/v/' + 'A'.repeat(64), '/v/' + 'a'.repeat(65), '/', '/x/' + ID, '/d/' + ID + '/nope']) assert.equal((await call(env, 'GET', p)).status, 400, p);
  assert.equal((await call(env, 'PUT', '/v/abc', { token: TOK, body: bytes('x') })).status, 400);
  assert.equal((await call(env, 'DELETE', '/v/' + ID)).status, 405);
  assert.equal((await call(env, 'PUT', '/d/' + ID + '/2026-12-01', { token: TOK, body: bytes('x') })).status, 405);
});

test('latest copy lasts a year, day copy 8 days, one per day', async () => {
  const env = mk();
  await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('first') });
  const day = new Date().toISOString().slice(0, 10);
  assert.equal(env.SYNC.ttl.get('v:' + ID), 365 * 86400);
  assert.equal(env.SYNC.ttl.get('d:' + ID + ':' + day), 8 * 86400);
  // a copy of another day is kept next to it, and a second upload the same day replaces that day's copy
  await env.SYNC.put('d:' + ID + ':2020-01-01', bytes('old'), { expirationTtl: 8 * 86400 });
  await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('second') });
  const keys = [...env.SYNC.m.keys()].filter((k) => k.startsWith('d:'));
  assert.equal(keys.length, 2);
  const read = async (p) => new TextDecoder().decode(await (await call(env, 'GET', p)).arrayBuffer());
  assert.equal(await read('/d/' + ID + '/' + day), 'second');
  assert.equal(await read('/d/' + ID + '/2020-01-01'), 'old');
  assert.equal(await read('/v/' + ID), 'second');
  assert.equal((await call(env, 'GET', '/d/' + ID + '/2020-01-02')).status, 404);
});

test('CORS only for listed origins, from the secret', async () => {
  const env = mk();
  const ok = await call(env, 'OPTIONS', '/v/' + ID, { origin: ORIGIN });
  assert.equal(ok.status, 204);
  assert.equal(ok.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.match(ok.headers.get('Access-Control-Allow-Headers'), /Authorization/);
  assert.match(ok.headers.get('Access-Control-Allow-Methods'), /PUT/);
  assert.equal((await call(env, 'GET', '/v/' + ID, { origin: 'https://other.example' })).headers.get('Access-Control-Allow-Origin'), 'https://other.example');
  assert.equal((await call(env, 'GET', '/v/' + ID, { origin: 'https://evil.example' })).headers.get('Access-Control-Allow-Origin'), null);
  assert.equal((await call({ SYNC: kv() }, 'OPTIONS', '/v/' + ID, { origin: ORIGIN })).headers.get('Access-Control-Allow-Origin'), null);
});

test('each upload gets the next version as ETag, and reads return it', async () => {
  const env = mk();
  const a = await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('one') });
  assert.equal(a.headers.get('ETag'), '"1"');
  const b = await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('two'), headers: { 'If-Match': '"1"' } });
  assert.equal(b.status, 200);
  assert.equal(b.headers.get('ETag'), '"2"');
  const g = await call(env, 'GET', '/v/' + ID);
  assert.equal(g.headers.get('ETag'), '"2"');
  assert.equal(new TextDecoder().decode(await g.arrayBuffer()), 'two');
});

test('an upload naming an older version is refused with 412 and stores nothing', async () => {
  const env = mk();
  await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('one') });
  await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('two'), headers: { 'If-Match': '"1"' } });
  const stale = await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('stale'), headers: { 'If-Match': '"1"' } });
  assert.equal(stale.status, 412);
  assert.equal(stale.headers.get('ETag'), '"2"');
  assert.equal(new TextDecoder().decode(await (await call(env, 'GET', '/v/' + ID)).arrayBuffer()), 'two');
  // a copy from before versions (no counter) is version 0
  const old = mk();
  await old.SYNC.put('v:' + ID, bytes('legacy').buffer);
  assert.equal((await call(old, 'PUT', '/v/' + ID, { token: TOK, body: bytes('x'), headers: { 'If-Match': '"0"' } })).status, 200);
});

test('a read naming the current version gets 304 without the copy', async () => {
  const env = mk();
  await call(env, 'PUT', '/v/' + ID, { token: TOK, body: bytes('one') });
  const r = await call(env, 'GET', '/v/' + ID, { headers: { 'If-None-Match': '"1"' } });
  assert.equal(r.status, 304);
  assert.equal(r.headers.get('ETag'), '"1"');
  assert.equal((await call(env, 'GET', '/v/' + ID, { headers: { 'If-None-Match': '"0"' } })).status, 200);
});

test('CORS lets the app send version headers and read the ETag', async () => {
  const r = await call(mk(), 'OPTIONS', '/v/' + ID, { origin: ORIGIN });
  assert.match(r.headers.get('Access-Control-Allow-Headers'), /If-Match/);
  assert.match(r.headers.get('Access-Control-Allow-Headers'), /If-None-Match/);
  assert.equal(r.headers.get('Access-Control-Expose-Headers'), 'ETag');
});
