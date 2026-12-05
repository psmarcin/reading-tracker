## 1. Worker

- [x] 1.1 Version counter `n:<id>` per id; `ETag` on uploads and reads; 412 on a stale `If-Match`; 304 on a current `If-None-Match`; uploads without `If-Match` as before
- [x] 1.2 CORS allows `If-Match` and `If-None-Match` and exposes `ETag`
- [x] 1.3 Worker tests for versions, 412, 304 and CORS

## 2. App

- [x] 2.1 `sync.js`: uploads name `ver`; a 412 sets `conflict` and stops uploads; `pull()` on open, return to the app and back online
- [x] 2.2 `app.js`: put a pulled copy in place (photos to IndexedDB, save, theme, render) unless a sheet, the add or edit form, or a focused field is in use
- [x] 2.3 Link (restore) records the version it linked to
- [x] 2.4 Settings: "Link this device", sync texts, conflict status

## 3. Checks and deploy

- [x] 3.1 `test/checks/590-sync-pull.js`; `260-sync.js` text updated
- [x] 3.2 Worker, logic, files and full browser runs pass
- [ ] 3.3 Deploy the Worker before the app
