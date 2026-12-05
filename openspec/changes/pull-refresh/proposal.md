## Why

With sync between the phone and a computer, the reader wants the usual way to fetch the latest data on demand: pull down on the Today screen, as in other iPhone apps. The app already pulls on open and on return, but there is no way to ask for it now and see the answer.

## What Changes

- On Today, while sync is on, dragging down from the top of the page shows a ring that follows the finger; letting go past the threshold syncs now: a change waiting here is uploaded first, then a newer copy is fetched. The ring spins meanwhile (static with Reduce Motion).
- A toast says what happened: "Updated from your other device.", "Up to date.", or why it could not (offline, unreachable, still sending, the copies differ).
- `sync.js` `pull()` now resolves what happened and a pull already running is shared, so a refresh during the automatic pull waits for its answer.
- Other tabs, open sheets and sync off: no pull.

## Capabilities

### New Capabilities

### Modified Capabilities
- `data-sync`: new requirement "Pull to refresh on Today".

## Impact

- New `js/refresh.js` (in `sw.js` FILES), `#ptr` in `index.html`, styles, `js/sync.js` (`pull` outcomes, `syncNow`). New check `test/checks/600-pull-refresh.js`. No data change.
