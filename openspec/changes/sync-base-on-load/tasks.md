## 1. Sync

- [x] 1.1 `sync.js` `seedBase()`, called in `app.js` after `Covers.init` and before the first save
- [x] 1.2 `upload(blind)`: a device without version and base merges first; new key, resume, empty server and merged copy go blind
- [x] 1.3 `mergeBlobs`: without a base a tie takes the server copy (unit test)

## 2. Checks

- [x] 2.1 `630-sync-base-on-load.js`: save while opening keeps the phone's finished book; no blind upload without a version
- [x] 2.2 Full runs pass
