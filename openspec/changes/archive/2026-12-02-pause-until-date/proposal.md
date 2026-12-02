## Why

Pause offers 1 week, 1 month or Indefinitely. The reader sometimes knows the exact day to pick a book up again (after a trip, when a series' next part arrives).

## What Changes

- The pause sheet gets "Until a date": a native date picker, tomorrow or later. Choosing a date pauses the book until then; it returns by itself on that day like the other pauses.

No data change: `pausedUntil` already holds the date.

## Capabilities

### New Capabilities

### Modified Capabilities
- `book-library`: adds a chosen return date to Pause.

## Impact

`detail.js` (pause sheet), `app.js` (action), `style.css`, `test/smoke.html`.
