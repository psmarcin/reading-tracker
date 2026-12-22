## Why

Since 2026.12.22.3 the log window starts on Today in the morning when the book already has an entry for yesterday. The reader may log one session during the day and read again before bed without logging, so the next morning Yesterday is the better start.

## What Changes

- Before 12:00 the log window starts on Yesterday again, whatever is already logged. From 12:00 on it starts on Today, as before.
- The rest of phone-recording-fixes stays.

## Capabilities

### New Capabilities

### Modified Capabilities
- `reading-log`: the default day in the log window.

## Impact

- `js/logic.js` (`preselectDate`), `js/sheet.js`, `js/changes.js`, unit test and `670-phone-recording.js`.
