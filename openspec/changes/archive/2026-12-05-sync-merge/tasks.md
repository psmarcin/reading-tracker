## 1. Merge

- [x] 1.1 `logic.js`: `syncBase` (photos as fingerprints) and `mergeBlobs(base, local, remote)` with ties, orphan entries and per-book repair; unit tests
- [x] 1.2 `sync.js`: keep the base after upload, pull and link; `merge()` on a 412 or a newer copy while dirty, apply, upload with the merged version, up to 3 rounds; `conflict` only when it cannot merge; turn off forgets the base
- [x] 1.3 On open, a device with a version, nothing waiting and no base stores its data as the base (devices linked before this change)

## 2. Desktop Sync now

- [x] 2.1 Button on Today for fine pointers (`home.js`, `style.css`), handler in `refresh.js`, `view.syncing`

## 3. Checks

- [x] 3.1 `590-sync-pull.js` expects a merge; new `610-sync-merge.js`
- [x] 3.2 Logic, files, Worker and full browser runs pass; screenshots
