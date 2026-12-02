## 1. Logic and storage

- [ ] 1.1 `timerMinutes(start, now)` in `logic.js` with unit tests (0 s gives 1, 32 min, rounding)
- [ ] 1.2 Timer key in `store.js`: get, start, clear, try/catch; stale timer (book missing or not reading) cleared

## 2. Log window

- [ ] 2.1 Start timer button by Minutes; running state with elapsed time and Discard; "Timer running on <title>" for another book
- [ ] 2.2 Minutes field follows the timer until typed; 1 s interval only while the window is open with its book's timer
- [ ] 2.3 Save and Finished stop the timer; Discard stops it without saving

## 3. Home

- [ ] 3.1 Timer mark on the timed book's card

## 4. Verify

- [ ] 4.1 Smoke checks: start, elapsed from a stored start time in the past, Minutes follows, typed minutes win, save clears the timer, discard, other book message, Home mark
- [ ] 4.2 `node --test logic.test.js` and `node test/run.mjs --update` pass; screenshots at 390px light and dark of the log window with a running timer and of Home
