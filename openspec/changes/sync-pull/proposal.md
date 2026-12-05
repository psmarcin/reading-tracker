## Why

The reader wants the same data on her phone and on a computer. Sync today only uploads: a second device gets the data once through "Restore from sync" and never hears about later changes, and its own uploads would replace the phone's copy.

## What Changes

- **Worker versions each copy.** An upload gets a number (`ETag`); a read returns it. An upload that names the version it started from (`If-Match`) is refused with 412 when another device uploaded in between, so a stale device never overwrites newer data. A read naming the version it has (`If-None-Match`) gets 304 when nothing changed. Uploads without `If-Match` (older app versions) still work as before.
- **The app pulls.** When the app opens, comes back to the screen or comes back online, it asks the server for a newer copy. If there is one and this device has nothing waiting to upload, the app takes it (photos into IndexedDB, as a restore does) and redraws, without asking. It waits while a sheet is open, a form is being edited or a field has focus.
- **Both changed.** If this device has changes waiting and the server copy changed too (the 412, or a newer copy while dirty), nothing is overwritten on either side: uploads stop and Settings says the copies differ. The merge that resolves this is the next change (`sync-merge`, proposed, not built).
- **Settings text.** "Restore from sync" becomes "Link this device" (same flow), and the panel says sync keeps this device and the reader's other devices up to date.

## Capabilities

### New Capabilities

### Modified Capabilities
- `data-sync`: new "Versioned copies" and "Pull newer copies" requirements; "Restore from sync" becomes "Link this device"; "Automatic upload" sends the version it started from.

## Impact

- `sync/worker.js` (+ tests): version counter key `n:<id>`, `ETag`, `If-Match`, `If-None-Match`, CORS `If-Match`/`If-None-Match` allowed and `ETag` exposed. The Worker must be deployed before the app.
- `js/sync.js`, `js/app.js` (applying a pulled copy), `js/settings.js` (texts). New browser check `test/checks/590-sync-pull.js`. No change to the data blob; the sync side key gains `ver` and `conflict`.
