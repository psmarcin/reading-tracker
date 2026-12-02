## 1. Spec

- [x] 1.1 proposal, design, spec deltas, `openspec validate covers-idb --strict`

## 2. Pure helpers

- [ ] 2.1 `js/logic.js`: `COVER_MARK`, `isInlineCover`, `coverSrc(book, map)`, `withInlineCovers(blob, map)`; tests in `js/logic.test.js`

## 3. Storage module

- [ ] 3.1 `js/covers.js`: open, load all into the map (3 s limit), `put`, `remove`, `init(books)` migration, `adopt(books)`, `prune(ids)`
- [ ] 3.2 `js/store.js`: `save()` returns true or false
- [ ] 3.3 `sw.js` FILES lists `js/covers.js`

## 4. Wire in

- [ ] 4.1 `js/ui.js` `cover()` reads `coverSrc`; `js/app.js` awaits `init` before the first render and saves if anything moved
- [ ] 4.2 `js/add.js`: new photo to IndexedDB then marker, inline on failure; untouched cover kept; remove photo deletes the entry
- [ ] 4.3 `js/app.js`: delete book removes the entry; export and `js/sync.js` upload inline the covers; import and restore adopt inline covers, prune after a successful save

## 5. Worker

- [ ] 5.1 `sync/worker.js` cap 20 MB; `sync/worker.test.js` boundary at 20 MB (the coordinator redeploys)

## 6. Checks and docs

- [ ] 6.1 Browser checks: new cover to IndexedDB with marker only; old inline blob migrates and still shows; export has the data URL; import shows covers; delete book removes the entry; IndexedDB failure keeps the cover inline
- [ ] 6.2 CLAUDE.md data shape documents the marker
- [ ] 6.3 Screenshots at 390px light and dark: Shelf and a book page with photo covers after migration
