## 1. Fix

- [x] 1.1 `js/app.js`: record the last click time (capture phase) and `popstate`'s `hasUAVisualTransition`; skip the pop slide when the browser animated it or no click came within 1 s

## 2. Verify

- [x] 2.1 `test/checks/motion.js`: Back still pops with a transition; `history.back()` with no click returns without a transition
- [x] 2.2 `node --test js/logic.test.js`, `node --test test/files.test.js`, `node test/run.mjs --update` pass
