## Why

With sync on a phone and a computer, both can change the data before either syncs (the phone offline, say). Today that stops sync on one device until something is done by hand. The reader asked for a real merge, and for a desktop way to sync on demand, like pull to refresh on the phone.

## What Changes

- **Three-way merge.** Each device keeps the copy it last synced (its base: `reading-tracker-sync-base`, photos only as fingerprints). When both changed, the app fetches the server copy and merges record by record against the base: books by id, entries by book and date, settings by key. What only one side changed is kept, from either side, deletes included; a book deleted on one side drops the entries the other added. When both changed the same record: an entry keeps the higher page, a book or setting keeps this device's version. A book whose merged pages would go backwards or out of range takes one device's book and entries whole. The result is put in place (photos into IndexedDB) and uploaded naming the server version it merged with; another device uploading in between repeats the merge, up to 3 times.
- **Devices linked before this change** store their base on the next open (when nothing waits to upload, the data there is the server copy).
- **When it cannot merge** (the server copy fails the import check, or the repaired result does), nothing is replaced on either side and Settings says the changes could not be merged; the merge is tried again when the app opens.
- **Desktop Sync now.** On Today, devices with a mouse or trackpad (`hover: hover` and `pointer: fine`) get a round Sync now button at the top right: a tooltip with the last sync time, keyboard focusable, spins while syncing, then the same toast as pull to refresh ("Merged with your other device." is new). Browser reload (Cmd/Ctrl+R) is left alone.

## Capabilities

### New Capabilities

### Modified Capabilities
- `data-sync`: new "Merge both devices' changes" and "Sync now on desktop"; "Pull newer copies" merges instead of stopping when both changed.

## Impact

- `js/logic.js` (`syncBase`, `mergeBlobs`, unit tests), `js/sync.js` (base, `merge()`, upload outcome), `js/settings.js` (link keeps the base), `js/home.js` + `js/refresh.js` + `js/ui.js` (`view.syncing`) + `style.css` (button). Checks `590-sync-pull.js` updated, new `610-sync-merge.js`. No change to the data blob or the Worker.
