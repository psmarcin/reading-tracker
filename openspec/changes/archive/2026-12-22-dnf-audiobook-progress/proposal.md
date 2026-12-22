## Why

On Books, the DNF fold says "stopped at p. 339 of 600" for an audiobook. Those numbers are minutes, not pages. The book's own page already shows the same position in hours and minutes.

## What Changes

- A DNF audiobook's line on Books reads "stopped at 5 h 39 min of 10 h 00 min". Paper and e-books keep "stopped at p. 120 of 300".
- Display only: saved data does not change.

## Capabilities

### New Capabilities

### Modified Capabilities
- `book-library`: the DNF line on the shelf uses the book's own unit.

## Impact

- `js/shelf.js` (DNF line, with the existing `hm` helper from `ui.js`), `js/changes.js` (new top entry), a check in `test/checks/150-shelf.js`.
