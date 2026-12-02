## Context

`cover` is a data URL string inside the one localStorage blob. localStorage is about 5 MB on iOS and the blob is
rewritten whole on every save. IndexedDB has far more room and stores strings natively.

## Decisions

- **One store, key = book id.** Database `reading-tracker-covers`, store `covers`, value = the data URL string
  (a Blob would need object URLs and revoking; a string keeps export and sync trivial). A write counts only when its
  transaction completes.
- **Marker in the blob.** `book.cover` is `null`, an inline data URL (legacy, or the fallback), or `'idb'`. No version
  bump: `validateBlob` already accepts any string, and older exports (inline) import unchanged. CLAUDE.md documents the marker.
- **Synchronous rendering.** `covers.js` holds an in-memory `Map` (id to data URL). `app.js` awaits `init()` once before the
  first render; `ui.js cover()` reads `L.coverSrc(book, map)`. A marker without an entry, or a failed IndexedDB, shows the
  generated cover. `init` reads everything with one transaction (about 4 MB for 200 books, tens of ms) and gives up
  after 3 s, so a stuck IndexedDB can never leave the screen blank.
- **Migration, never lose a photo.** For each book with an inline cover: write to IndexedDB, wait for the transaction to
  complete, only then set `cover = 'idb'`. After the loop, one `save()` if anything moved. If any step fails that book keeps
  its inline cover and is retried next start. Interrupted between write and save: the blob still holds the inline cover,
  the entry is overwritten next time.
- **Export and sync inline the covers back** with a pure `withInlineCovers(blob, map)`: a copy of the blob where each
  marker is replaced by the data URL (`null` when the entry is missing). The stored blob is never touched.
- **Import and restore.** Inline covers of the incoming blob are written to IndexedDB first (failures stay inline), then the
  blob is saved. A marker inside an incoming file is not trusted (exports never contain one) and becomes `null`.
  Entries of books no longer present are removed only after the save succeeded, so a failed save cannot orphan the old data.
- **Edit form.** The form works on the data URL. An untouched cover keeps the book's current value (marker or inline).
  A new photo is written to IndexedDB, then the marker is stored; on failure the data URL is stored inline.
- **Delete.** Delete book and Remove photo delete the entry, best effort after the save; a leftover entry is harmless.
- **Storage errors.** If a cover cannot be written to IndexedDB it stays inline in the blob. If that then does not fit
  localStorage, `save()` shows its existing "Could not save" alert. Nothing is dropped silently.
- **Worker cap 20 MB.** 200 covers at 25 KB is 5 MB of text plus the book data; 20 MB leaves room and stays under KV's
  25 MiB value limit. The abuse bound is the per-IP rate limit.

## Risks

- Safari may evict IndexedDB for a site not used for a week in the browser; an installed home-screen app is exempt, and
  sync and export hold the covers inline as a second copy.
- If IndexedDB is unavailable for a whole session (open failed or timed out) while the blob has markers, sync skips the upload,
  stays dirty and says "Photos could not be read on this phone. Sync waits so the server keeps them.", and Export asks
  "Photos could not be read. Export without photos?" first. A marker whose entry is missing while IndexedDB works is
  genuinely missing and goes out as null.
- The 5 MB limit is stated in `encrypted-sync`'s "Sync server storage", not yet archived, so this change adds an "Upload size limit"
  requirement and edits that sentence to 20 MB in place; `encrypted-sync` should be archived before this change.
