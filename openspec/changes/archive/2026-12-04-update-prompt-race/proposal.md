## Why

The "New version ready" prompt sometimes never appears after a deploy. The service worker refreshes every app file when it sees a changed one and then posts `update-ready` to the open windows, but a page that is still loading is not yet one of its clients, so the message is lost. The update check in `test/run.mjs --update` fails intermittently on Linux WebKit for the same reason, which blocks deploys.

## What Changes

- `sw.js` remembers when its last refresh finished and answers a `hello` message from a page: if a refresh finished after that page started (or is still running and then finishes), it replies `update-ready`.
- `js/app.js` sends `{ type: 'hello', since: performance.timeOrigin }` to the controlling worker on start.
- No change to what is cached, when, or to the prompt itself.

## Capabilities

### Modified Capabilities
- `offline-app`: the update prompt also appears when the refresh finishes while the page is still loading.

## Impact

`sw.js`, `js/app.js`. No data change.
