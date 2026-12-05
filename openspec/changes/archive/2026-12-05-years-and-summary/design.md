## Decisions

- The lead drops pages and minutes instead of being reworded: the same facts sit on the Yearly page, and two different definitions (full length vs logged in the year) caused the mismatch. `yearSummary` loses `pages` and `minutes` so no screen can show them again by accident.
- Rating is rounded to two decimals in `yearSummary`; screens use `toFixed(2)` so 4 reads "4.00" on the Books lead and the Goals line alike.
- Year stepper copies the month stepper: `location.replace`, so Back leaves in one step. The first year is the earliest finished book or entry (`firstYear`); with no data both buttons are disabled. The h1 reads "Yearly goal" like "Monthly goal"; the year sits in the stepper.
- `sharePct(p)`: whole percent, capped at 99 unless the goal is met (`isMet`). Used by Today (ring, dots), Goals daily card, Calendar and Log day panels. `pct(book)` in `ui.js` is capped the same way until the last page. ponytail: the log sheet's "adds N%" is an increment, left as is.

## Audit result

Invariants checked on real data (script outside the repo) and by unit tests on synthetic data: month stats sum to year stats; finished counts agree across `booksFinishedIn`, `yearGrid`, `finishedIn`, `yearSummary`; goal-met days agree with the calendar; `dayTotals`, `pagesByDay`, `countedOn`, `dayEntries` agree; audiobook minutes never enter pages. Intended differences: Yearly panel counts pages logged in the year, books finished with no log (history imported without entries) add to the book count but not to pages; entries dated before a start date still count.

## Risks

- Existing checks that asserted the old lead text were rewritten, not loosened.
