## 1. Fix

- [x] 1.1 `js/sheet.js`: track `pressing` between pointerdown and pointerup; pointerleave/pointercancel clear `byPointer` only while pressing
- [x] 1.2 `js/sheet.js`: an input on Minutes always sets `touched`, so the estimate never refills a cleared field

## 2. Verify

- [x] 2.1 `test/checks/390-logfix.js`: touch order (down, up, out, leave, click) steps once; slide-off then keyboard click steps once; clearing Minutes leaves it empty, also after a step
- [x] 2.2 `node --test js/logic.test.js`, `node --test test/files.test.js`, `node test/run.mjs --update` pass
