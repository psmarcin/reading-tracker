## Why

All reading history lives in one phone's storage. iOS cannot save a backup file without a tap, so a lost or
wiped phone loses everything since the last weekly export. An automatic, private copy off the phone closes that gap
without an account, an email or a server that can read the data.

## What Changes

- New Cloudflare Worker (`sync/`, free plan, Workers KV) that stores one encrypted blob per anonymous id. It never
  sees the data or who it belongs to: the id is a hash, the body is ciphertext.
- The Worker's address is never in the repo or the deployed site. It is pasted once on the phone when sync is turned
  on, and travels inside the sync key with the code.
- Settings gets a Sync section: Turn on (paste the server address once; makes a random code and shows the sync key
  with Copy), last synced, Show sync key, Turn off; and Restore from sync (paste a sync key, check the data like an
  import, confirm, replace).
- While sync is on, every save uploads the encrypted data about 10 s later; a failed or offline upload retries when
  the app opens or comes back online.
- The server keeps the latest copy plus one copy per day for 7 days, and forgets a copy not updated for a year.
- No change to the data blob. The sync key lives in its own local key and is never in an export.

## Capabilities

### New Capabilities

- `data-sync`: encrypted automatic copy to a server, recovery code, restore, and the Worker's storage rules.

### Modified Capabilities

## Impact

New `sync.js` (client: keys, encrypt, upload, restore) and `sync/worker.js`, `sync/wrangler.example.toml` (the real `wrangler.toml` is gitignored),
`sync/worker.test.js`. `store.js` (a hook after save), `settings.js` and `app.js` (Sync section and actions),
`sw.js` FILES and `test/run.mjs` APP_FILES, `test/smoke.html`, `CLAUDE.md`. Deploying the Worker is a one-time
`npx wrangler deploy` from `sync/` with the account already logged in; allowed origins are a Worker secret.
