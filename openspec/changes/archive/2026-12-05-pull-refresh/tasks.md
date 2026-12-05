## 1. Pull to refresh

- [x] 1.1 `sync.js`: `pull()` resolves its outcome and is shared while running; `syncNow()` uploads a waiting change, pulls and returns one line
- [x] 1.2 `js/refresh.js`: touch drag on Today (sync on, page at the top, no open sheet), ring follows, release past 70 px syncs and toasts; added to `sw.js` FILES
- [x] 1.3 `#ptr` ring in `index.html` and `style.css`, spin only when motion is allowed

## 2. Checks

- [x] 2.1 `test/checks/600-pull-refresh.js`
- [x] 2.2 Logic, files, Worker and full browser runs pass; ring screenshots at 390px light and dark
