## 1. Worker

- [x] 1.1 `sync/worker.js`: GET and PUT `/v/<id>`, OPTIONS; id format, 5 MB cap, write token by first use, latest + day copy TTLs, CORS from the `ALLOWED_ORIGINS` secret
- [x] 1.2 `sync/worker.test.js` with an in-memory KV: read, first write, wrong token 403, oversize 413, bad id 400, day copies, CORS
- [x] 1.3 `sync/wrangler.example.toml` committed, `sync/wrangler.toml` gitignored; create the namespace, set `ALLOWED_ORIGINS`, deploy; curl check GET 404 and PUT 200; no Worker address in any committed file

## 2. Client

- [x] 2.1 `sync.js`: code make/format, sync key `<https address>#<code>` build/parse, HKDF id/token/key, encrypt/decrypt, upload with debounce and retry on open and online; unit-testable parts in `logic.js` where pure
- [x] 2.2 `store.js` after-save hook; `sync.js` in `sw.js` FILES and `test/run.mjs` APP_FILES
- [x] 2.3 Settings Sync section: Turn on (paste server address once, sync key, Copy), last synced or failing, Show sync key, Turn off with confirm; Restore from sync with checks and confirm
- [x] 2.4 Browser checks in `test/smoke.html` with a fake Worker: turn on with a fake address `https://sync.example/` uploads ciphertext, bad address refused, change uploads after the debounce, offline retry on open, restore, wrong code, turn off, export has no code

## 3. Finish

- [x] 3.1 `CLAUDE.md` (side key, Worker, deploy command) and README (sync, restoring a day copy by hand)
- [x] 3.2 Tests pass; screenshots of the Sync section at 390px light and dark
- [x] 3.3 Phone check: turn on, log, see Last synced; restore the sync key in a private Safari tab (moved to docs/phone-check.md)
