## Why

The log window names the book (cover and title) but offers no way to its book page, where the reader edits dates, rating, note, entries and the finish-by date. Today she has to close the window and go through Books.

## What Changes

- In the log window header, the cover and title (with the "On page N of M" line) become one link to `#/book/<id>`.
- Following it closes the log window (as any route change does) and opens the book page; Back returns to the screen the window was opened from.
- The "Which book?" picker header is unchanged.

## Capabilities

### Modified Capabilities
- `reading-log`: the log window header links to the book page.

## Impact

`js/sheet.js`, `style.css`, new check `test/checks/380-loglink.js`. No data change.
