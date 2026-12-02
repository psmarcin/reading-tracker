## Why

There is nowhere to keep books the reader wants to read next. Adding them as Reading puts them on Home and in the log window before they are started.

## What Changes

- New status To read. The add form gets a choice "Reading now" (default) or "To read".
- The Shelf shows To read, with its count, after Currently Reading: each book with a Start button. Search covers it.
- A To read book's page shows the status To read and offers Start reading (and Edit, Delete); no Log a day, Pause or Finish by.
- Start reading makes it a reading book from today: it appears on Home and in the log window.
- To read books are left out of Home, the log window book list, goals, stats and the shelf summary.

Data: `status` gains the value `'toread'` (data version stays 2; `validateBlob` and CLAUDE.md updated). Older data stays valid as it is.

## Capabilities

### New Capabilities

### Modified Capabilities
- `book-library`: adds the To read status.

## Impact

`logic.js` (STATUSES, `setStatus` to reading sets `startedOn` if empty), `logic.test.js`, `add.js`, `shelf.js`, `detail.js`, `app.js`, `style.css` (pill colour), `test/smoke.html`, `CLAUDE.md` data shape.
