## 1. Sync

- [x] 1.1 `fetch` in upload and fetchCopy with `AbortSignal.timeout(30000)`; timeout reads as a failed upload; unit or browser check
- [x] 1.2 Upload a dirty state at once on `visibilitychange` to hidden; browser check
- [x] 1.3 `store.js` reset sets a `paused` flag in the sync state; `upload` skips while paused; Settings shows the paused line with Resume sync (clears the flag and uploads) next to Restore; browser check

## 2. App

- [x] 2.1 `del-entry` uses `L.deleteEntry` with a snapshot and the Undo toast like `deleteFromSheet`; browser check
- [x] 2.2 Escape ids and dates in attribute interpolations across render modules (`esc`); browser check with an imported id containing a quote renders inert
- [x] 2.3 Reading log Back uses the in-app previous-route check, fallback `#/stats`
- [x] 2.4 Dark `--toast-link` in both dark blocks of `style.css` at 4.5:1 or more on the dark toast; check contrast in the browser run

## 3. Finish

- [x] 3.1 Tests pass; screenshots at 390px light and dark of the paused sync line and the dark toast
