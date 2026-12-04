## 1. Fix

- [x] 1.1 `sw.js`: record `refreshedAt` when `refreshAll` finishes; on a `hello` message wait for any running refresh, then reply `update-ready` when `refreshedAt > since`
- [x] 1.2 `js/app.js`: post `{ type: 'hello', since: performance.timeOrigin }` to `navigator.serviceWorker.controller` on start

## 2. Verify

- [x] 2.1 `node --test js/logic.test.js`, `node --test test/files.test.js`, `node test/run.mjs --update` pass on macOS
- [x] 2.2 `node test/run.mjs --update` passes repeatedly in the Linux Playwright image (where it failed intermittently before)
