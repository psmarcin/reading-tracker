## Why

Books finished before "finishing logs the rest" existed still have a last position below their total, so their last
pages never counted in goals, streaks or stats. Two Settings texts are also misleading: a paused sync is announced
twice, and Backup says the data lives only on the phone even when sync keeps a copy.

## What Changes

- On a read book's page, saving the Finished date (even unchanged) logs the missing rest on that date, like finishing does, and says so in a toast. Nothing missing: saves as before.
- Settings says "Sync is paused" once.
- The Backup panel says sync keeps an encrypted copy off the phone, and that Export is a second copy, when sync is on.

## Capabilities

### New Capabilities

### Modified Capabilities

- `book-library`: Start and finish dates.
- `data-backup`: Backup panel wording.

## Impact

`js/app.js` (date-save), `js/settings.js`, `js/logic.test.js`, `test/checks/`. No data shape change.
