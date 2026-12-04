## Why

The reader has no way to start over. Clearing it by hand means clearing site data in the phone's browser settings, which also removes the app's offline cache. A clearly marked Delete all data action at the bottom of Settings makes a clean start possible, for example before handing the phone on.

## What Changes

- Settings gets a last section, "Danger zone", with a short muted line and a full-width destructive button "Delete all data".
- The button asks with the native `confirm()`. Cancel changes nothing.
- On OK: the data blob becomes the empty version 2 blob of a first start, every cover photo is cleared from IndexedDB, sync is turned off (the server copy is left untouched and never overwritten), the last backup marker and the reading timer are removed, and any pending undo is dropped.
- The app then opens Today with the welcome state and a toast "All data deleted". There is no undo.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `settings`: adds the Danger zone and the wipe behaviour (ADDED requirement, no existing requirement changes).

## Impact

- `js/settings.js` (markup and action), `js/covers.js` (`clear`), `js/sync.js` unchanged (uses `turnOff`), `style.css` (button spacing), `test/checks/410-wipe.js`.
- No data shape change, no version change. Exports and the Worker are untouched.
