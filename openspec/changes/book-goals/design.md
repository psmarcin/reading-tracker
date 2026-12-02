# Design

## Context

Finished books carry `status: 'finished'` and `finishedOn`; `yearSummary` already counts a year. Pages left
come from `totalPages` and `currentPage`; audiobooks keep minutes in the same fields.

## Decisions

- **Storage**: `settings.bookGoals = { month: null|int, year: null|int }` and `book.target: null|'YYYY-MM-DD'`.
  Both are optional in `validateBlob` (missing means off) so version 2 data and exports remain valid and no
  conversion is needed. Nothing derived is stored.
- **Counting**: `booksFinishedIn(data, prefix)` counts books with status finished whose `finishedOn` starts with
  `YYYY-MM` or `YYYY`. Changing a finish date therefore moves a book between periods.
- **Pace needed**: `paceNeeded(data, book, today)` returns `null` without a target, for a book that is not
  reading, or with nothing left. Otherwise `{ passed: true }` when the target is before today, else
  `{ perDay, days, left }` with `days` counting today and the target day, and `perDay = ceil(left / days)`.
- **Settings input**: a plain numeric field per goal, empty meaning off; anything else than empty or a whole number
  of at least 1 is refused with the existing message.
- **Finish by input**: a native date input (min today) with a Clear button, saved on change, shown only while reading.
  Placed below the Started and Finished rows. A target kept on a paused, finished or DNF book is not shown and is not an error.
- **Wording**: "N pages a day to finish by D Mon", "N min a day ..."; "Target passed" with no urgency.

## Risks

- Several sessions edit `style.css` and `app.js`: additions go in their own commented block and small hooks.
