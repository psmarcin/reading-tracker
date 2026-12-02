## Context

The log window (`sheet.js`) already has a Minutes field with a prefill (`minutesText`, `prefillMinutes`) that stops following once the reader types (`sheet.touched`). iOS suspends a home-screen app in the background, so a timer must be a stored start time, never a counter.

## Decisions

- **Storage:** `localStorage['reading-tracker-timer'] = { bookId, start }` (epoch ms), next to `reading-tracker-exported` in `store.js`, read and written in try/catch. Not in the data blob: exports and `validateBlob` stay unchanged, and an import never carries a timer.
- **Elapsed:** pure `timerMinutes(start, now)` in `logic.js` = `max(1, round((now - start) / 60000))`; unit tested. The clock is passed in.
- **Minutes follow:** `minutesText` returns the timer's minutes when the timer is on this book and the reader has not typed; else the current prefill. A `setInterval` of 1 s runs only while the log window is open with a running timer on its book, updating the elapsed text (m:ss, h:mm:ss past an hour) and, when untouched, the Minutes field via `updateCalc` (no re-render, so the keyboard stays up). Cleared on close.
- **Save:** after a successful save of the timer's book, the timer key is removed. Finished from the window also removes it. Discard removes it and re-renders.
- **Home:** the card of the timed book gets a small "⏱ Timer running" line; no live count on Home (no interval outside the window).
- **No cap:** a forgotten timer shows a large number in Minutes before saving; the reader can type over it or Discard.

## Risks / Trade-offs

- [Timer forgotten for a day] -> visible in the field before Save; Discard is one tap.
- [Deleted or finished book with a running timer] -> a timer whose book is gone or not reading is ignored and removed on the next render.
