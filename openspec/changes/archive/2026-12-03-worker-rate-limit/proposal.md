## Why

The sync Worker accepts uploads from anyone who learns its address. A script looping over random ids could exhaust
the free plan's daily KV writes (1,000) and stop the reader's own sync for the day, or fill storage.

## What Changes

- The Worker limits uploads per client IP with the Workers rate limiting binding: at most 10 uploads per 60 s per IP.
- Over the limit it answers 429 with Retry-After; the app treats 429 like any failed upload (retried later).
- Reads are not limited (they cost no writes).
- If the free plan refuses the binding, the change stops and reports instead of deploying something else.

## Capabilities

### New Capabilities

### Modified Capabilities

- `data-sync`: upload rate limit.

## Impact

`sync/worker.js`, `sync/worker.test.js`, `sync/wrangler.example.toml` (`[[ratelimits]]`), the local gitignored
`sync/wrangler.toml`, redeploy of the Worker. App: the 429 message in `js/sync.js`.
