## 1. Code

- [ ] 1.1 `js/covers.js`: add `clear()` that empties the map and the IndexedDB store (best effort).
- [ ] 1.2 `js/settings.js`: add the Danger zone panel as the last section of `settings()`.
- [ ] 1.3 `js/settings.js`: add the `wipe` action (confirm, `Sync.turnOff`, `Covers.clear`, empty blob, `save`, remove `EXPORTED` and timer, `applyTheme`, go to `#/`, toast).
- [ ] 1.4 `style.css`: spacing for the full-width danger button if needed.

## 2. Checks

- [ ] 2.1 `test/checks/410-wipe.js`: cancel keeps data; confirm empties books, entries, covers, sync key; no upload; Today welcome; toast without Undo; reload still empty.
- [ ] 2.2 Run `node --test js/logic.test.js`, `node --test test/files.test.js`, `node test/run.mjs --update`; screenshots at 390px in light and dark.
