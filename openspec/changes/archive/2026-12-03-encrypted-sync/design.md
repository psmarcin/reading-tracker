## Context

The app is a static PWA on GitHub Pages; all data is one JSON blob in localStorage (`store.js`). iOS gives
home-screen apps no background time and no silent file writes, so an off-phone copy has to be uploaded while the app
is open. The repo is public: nothing secret or personal can live in it. A Cloudflare account is logged in.

## Goals / Non-Goals

**Goals:** an automatic copy off the phone, readable by nobody but the holder of the code; restore on a new phone;
free plan; no account or email.

**Non-Goals:** two phones editing at once (last upload wins), merging, restoring a day copy from the app (by hand
with curl, see README), sync of the timer or other side keys.

## Decisions

- **Workers KV, one value per id.** Free plan (checked 2026-12-02 in Cloudflare docs): 1,000 writes and 100,000
  reads a day, 25 MiB per value, 1 GB storage, 1 write per second per key. One reader writes a few dozen times a
  day. D1 and Durable Objects are more machinery for one blob. Keys: `v:<id>` latest (TTL 1 year),
  `d:<id>:<YYYY-MM-DD>` day copy (TTL 8 days, so 7 full days are kept), `t:<id>` sha256 of the write token.
- **Keys from one code.** The code is 16 random bytes, shown as 26 base32 characters in groups of four. HKDF-SHA256
  with info `id`, `write` and `key` gives the id (hex), the write token and an AES-GCM-256 key. Body is
  12-byte IV followed by the ciphertext of the JSON. Web Crypto only, no library.
- **Write protection by first use.** The first PUT for an id stores sha256(token); later PUTs must match. Someone
  who learns the id from a request can read ciphertext but not overwrite or delete it.
- **Upload timing.** `store.save` calls a hook that `sync.js` sets: mark dirty in the sync key, debounce 10 s,
  PUT. On app open and on `online`, a dirty state uploads. ponytail: no upload on going to the background, since
  keepalive fetch caps the body at 64 KB; the next open catches up.
- **Abuse.** Public endpoint, no account. A 5 MB cap and the fixed id format bound each request; the worst case of
  spam is the free daily write quota running out, which pauses sync for the day and loses nothing on the phone.
  ponytail: no rate limiter until abuse shows.
- **No server address in the repo or the site.** A static site cannot hide a value it ships: a build-time env
  variable would still sit in the deployed JS for anyone to read, and needs a build step. So the address is pasted once
  on the phone and kept in the sync key: `<https address>#<code>`, e.g. `https://example.workers.dev/#ABCD-EFGH-...`.
  One string to save in Passwords or Notes; Restore parses both halves. Tests use `https://sync.example/`.
- **Worker config out of git.** `sync/wrangler.toml` (KV namespace id) is gitignored; `sync/wrangler.example.toml`
  is committed with placeholders. CORS origins come from the `ALLOWED_ORIGINS` secret
  (`npx wrangler secret put ALLOWED_ORIGINS`, comma-separated), so the Worker source names no host either.
- **Service worker.** `sw.js` already skips other origins (`sw.js:28`), so Worker requests are never cached.
- **Local key** `reading-tracker-sync`: `{ server, code, lastOk: null|ISO, dirty: bool, error: null|string }`.

## Risks / Trade-offs

- Lost sync key = server copy is useless. The weekly file export stays as the second layer, and the Turn on screen says so.
- Restoring on a phone that also has data replaces it; the confirmation shows the counts, as import does.
- Cloudflare sees the IP address of uploads, not their content.
