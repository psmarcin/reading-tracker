## Why

- The reader uses Dystopia as a genre; it is not in the pick list.
- Once reading is logged the format is locked completely, but paper and e-book both count pages, so switching between them is safe. Only an audiobook (minutes) cannot swap with a page format.
- Saving a format change also reset the start page to 0 whenever the format changed, even between two page formats, which would shift every logged day's pages.

## What Changes

- `js/lists.js`: Dystopia joins the genre list.
- `js/add.js`: with logged reading, only the options of the other kind (pages vs time) are disabled; the note explains it. The start page is kept when the kind stays the same.
- New check `test/checks/450-genreformat.js`.

## Capabilities

### Modified Capabilities
- `book-library`: Dystopia genre; paper and e-book can swap after logging.

## Impact

`js/lists.js`, `js/add.js`, `test/checks/450-genreformat.js`. No data change.
