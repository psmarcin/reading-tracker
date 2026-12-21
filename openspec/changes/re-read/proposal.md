## Why

The reader asked for it (https://git.pshome.pl/psmarcin/reading-tracker/issues/1). Reading a book a second time means adding it again by hand, and nothing shows how many times it was read. She wants a Re-read on the book page that starts fresh tracking without losing the old logs, and to see how many times she read it.

## What Changes

- A Read or DNF book gets a quiet Re-read button on its page. It starts a new read of the same book: a new reading book with the same title, author, format, length, genre, series, source and cover photo, from page 0, started today, linked to the read it follows. It shows on Today at once, and the toast offers Undo.
- The earlier read keeps everything: its entries, rating, note, start and finish dates, status. Only the newest read of a book offers Re-read.
- A book read more than once shows a Reads panel on its page: how many times it was read, and each read with its dates or status, linked to that read's page.
- A finished re-read counts like any finished book: book goals, books read this year, the Read shelf (one card per read).
- Deleting one read keeps the others linked, so the count stays right.
- Data: books get an optional `rereadOf` (the id of the read it follows). No version change; an older app version ignores it.
- Skipped: one book holding several rounds (it would change how pages, finishing, goals, calendar and sync work); a re-read mark on shelf cards; copying rating, note or Finish by into the new read.

## Capabilities

### New Capabilities

### Modified Capabilities
- `book-library`: adds Re-read on a Read or DNF book and the Reads panel on the book page.

## Impact

- `js/logic.js` (`readsOf`, `canReread`, `rereadBook`, `validBook` accepts `rereadOf`) with unit tests in `js/logic.test.js`.
- `js/detail.js` (Re-read button and handler with cover copy, Reads panel, relink on delete); `style.css` only if the panel needs a rule.
- `CLAUDE.md` data shape. New browser check `test/checks/660-reread.js`. A What's new entry in `js/changes.js`.
- Sync, export and import carry the field as is; nothing to migrate.
