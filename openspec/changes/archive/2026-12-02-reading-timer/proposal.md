## Why

Minutes spent is typed from memory or left to the pace estimate. A timer started when reading begins gives the real number with no typing, and keeps counting while the app is closed.

## What Changes

- The log window gets "Start timer" next to Minutes. One timer at a time, for the book in the window.
- While it runs, the window shows the elapsed time and the Minutes field follows it (whole minutes, at least 1) until the reader types there.
- The timer keeps counting while the window is closed, the app is in the background or the phone is locked; it is a start time, not a running process.
- Save uses the Minutes field as today and stops the timer. "Discard" stops it without using it.
- The book's card on Home shows that its timer is running; tapping the card opens the log window as today.
- When a timer runs on another book, the window says so instead of offering Start.

No change to the data blob: the running timer is kept beside it in its own storage key, like the last export date.

## Capabilities

### New Capabilities

### Modified Capabilities
- `reading-log`: adds a reading timer to the log window.

## Impact

`sheet.js` (button, elapsed display, Minutes follow, save and discard), `store.js` (timer key), `logic.js` (elapsed minutes, pure), `home.js` (running mark), `style.css`, `test/smoke.html`, `logic.test.js`.
