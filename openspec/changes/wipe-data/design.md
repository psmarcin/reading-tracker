## Context

Settings already uses native `confirm()` for destructive steps (replace on import, Turn off sync). A first start builds `L.emptyData()`; `store.js` saves through `save()`.

## Decisions

- **Reuse the fresh-start blob.** `setData(L.emptyData())` then `save()`. This also resets the theme to the default, as a first start does, so `applyTheme` runs again.
- **Sync off before the save.** `Sync.turnOff()` runs first (it cancels the pending upload and removes the sync key), so the empty blob can never be uploaded over the server copy. The server copy stays; the confirm text and the sync-off text already tell the reader it needs the saved sync key.
- **Covers.** New `Covers.clear()` empties the map and the IndexedDB store, best effort like `remove`. It runs before the blob is replaced and is awaited, so a reload cannot find orphan photos. If IndexedDB is unreadable the blob is still wiped.
- **Side keys.** The last-backup marker (`EXPORTED`) and the reading timer are removed; they are outside the blob. Copies kept aside as `reading-tracker-unreadable-*` are left alone (they are recovery copies the app already tells the reader about).
- **Undo.** `save()` already calls `hideToast()`, which drops `view.undoData`; the "All data deleted" toast is shown after, with no snapshot, so it has no Undo button.
- **Where.** Last panel in `settings()`, `button.danger` styling (`--bad` text, contrast already meets 4.5:1), `type="button"`, at least 44px, full width.

## Risks

- Irreversible by design; mitigated by the confirm text pointing to Export.
