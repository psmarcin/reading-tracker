## 1. Fix

- [x] 1.1 `style.css`: `.cover span` breaks long words and may shrink; `.slot .cw` gets `min-width: 0`

## 2. Verify

- [x] 2.1 `test/checks/420-coverwidth.js`: a long title's cover fits its slot and matches the empty slots' height on the Goals card and the month page (fails on the old CSS)
- [x] 2.2 `node test/run.mjs --update` passes
