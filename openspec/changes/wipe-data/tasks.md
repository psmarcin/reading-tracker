## 1. Code

- [x] 1.1 `js/covers.js`: add `clear()` that empties the map and the IndexedDB store (best effort).
- [x] 1.2 `js/settings.js`: add the Danger zone panel as the last section of `settings()`.
- [x] 1.3 `js/settings.js`: add the `wipe` action (confirm, `Sync.turnOff`, `Covers.clear`, empty blob, `save`, remove `EXPORTED` and timer, `applyTheme`, go to `#/`, toast).
- [x] 1.4 `style.css`: spacing for the full-width danger button if needed.

## 2. Checks

- [x] 2.1 `test/checks/410-wipe.js`: cancel keeps data; confirm empties books, entries, covers, sync key; no upload; Today welcome; toast without Undo; reload still empty.
- [x] 2.2 Run `node --test js/logic.test.js`, `node --test test/files.test.js`, `node test/run.mjs --update`; screenshots at 390px in light and dark.
