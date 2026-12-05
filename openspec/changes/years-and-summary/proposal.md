## Why

The reader found the Books tab lead ("32 books" with a pages and listened line) wrapping badly, and saw different figures there and on the Yearly page. The lead showed the full length of finished books, the Yearly panel shows pages logged in the year. She also wants earlier years on the Yearly page, discreetly.

## What Changes

- Books lead shows only the count and "average ★ x.xx" (two decimals). Pages and listened time leave it: the Yearly page has the reading figures.
- The Yearly page gets a small year stepper (previous disabled at the first year with a finished book or entry, next disabled at the current year). The goal stays current-year only.
- Calculation audit of every computed figure. One real bug fixed: a day at 99.6% of its goal, or a book one page short, read "100%". Shares under the goal now read at most 99%.
- `yearSummary` returns count and rating only; pages and minutes come from `periodStats`.

## Impact

- `js/logic.js` (`yearSummary`, `firstYear`, `sharePct`), `js/shelf.js`, `js/goalpages.js`, `js/goals.js`, `js/home.js`, `js/calendar.js`, `js/log.js`, `js/ui.js`.
- No data shape change.
