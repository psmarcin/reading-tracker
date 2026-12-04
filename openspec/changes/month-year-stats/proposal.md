## Why

The reader misses the figures of the old Stats screen: pages read, minutes read, minutes listened and the bar that compares reading with listening. The month and year pages are where she looks back, so the figures belong there. Past months also grows without end on the month page.

## What Changes

- Month page: a "Reading in <month>" panel after the goal slots and form and before Past months, for the month being viewed.
- Year page: the same panel for the year, after the Books finished panel and before the month cover grids.
- The panel shows three figures (pages read, min read, min listened) and the Reading vs listening bar with its key, as the old screen did.
- Past months lists the 6 most recent months before the viewed month. Older ones sit in a native details "Earlier months (N)".
- `logic.js` gets `periodRange`, `dayTotals` and a smaller `periodStats` back (month and year only).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `goals-tab`: adds the reading panel and the Past months fold (ADDED requirements, no existing requirement changes).

## Impact

- `js/goalpages.js`, `js/logic.js`, `js/logic.test.js`, `style.css`, `test/checks/490-month-year-stats.js`.
- No data shape change, no version change. Nothing derived is stored.
