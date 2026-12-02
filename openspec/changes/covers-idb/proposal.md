## Why

Book covers are stored inside the localStorage blob as JPEG data URLs, 15-25 KB each. iOS gives a web app roughly 5 MB
of localStorage, so about 200 books with photos would make every save fail ("Could not save"). The sync Worker also
refuses uploads over 5 MB, so sync would stop at the same point.

## What Changes

- Cover photos live in IndexedDB (one object store, key = book id). The blob keeps `cover` as a short marker string,
  `'idb'`. The data stays version 2, no version bump; the marker is valid under the current `validateBlob`.
- At startup the app loads all covers into an in-memory map before the first render, so render functions stay synchronous.
  A missing cover falls back to the generated cover.
- Blobs with inline data URL covers are migrated on first load: write to IndexedDB, confirm, only then replace with the marker.
  If IndexedDB fails the inline cover stays.
- Export and sync upload put the covers back inline as data URLs, so export files keep today's format and older exports
  still import. Import and restore move inline covers to IndexedDB the same way.
- Delete book and Remove photo delete the IndexedDB entry.
- The Worker upload cap goes from 5 MB to 20 MB (KV allows 25 MiB).

## Capabilities

### New Capabilities

- `cover-storage`: where cover photos are kept, migration, failure behaviour.

### Modified Capabilities

- `data-backup`: export and import carry covers inline.
- `data-sync`: upload cap 20 MB (a new requirement, since the baseline is in the unarchived `encrypted-sync`), uploads carry covers inline.

## Impact

New `js/covers.js`; `js/logic.js` (pure helpers), `js/ui.js`, `js/add.js`, `js/app.js`, `js/sync.js`, `js/store.js` (`save`
returns whether it worked), `sw.js` FILES, `sync/worker.js` and its test, CLAUDE.md data shape. Worker needs a redeploy.
