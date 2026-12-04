## Why

The tab bar spends a whole tab on Settings, which the reader opens rarely, while the things the reader actually cares about after logging (the daily goal, books per month and year, finish-by deadlines) are scattered: the goal ring on Today, two numbers on Today for book goals, "Books per month/year" fields buried in Settings, deadlines only on each book's page. The chosen layout ("Calendar as spine") gives goals one home: a Goals tab. This is change 3 of 4 in the redesign (after today-and-deadlines and calendar-tab, before finish-rating).

## What Changes

- New **Goals** tab replacing the Settings tab in the tab bar. It shows the daily goal card (goal, today's progress, streak and best streak), a month card (slots for the month's books), a year card (cover strip and count against the year goal), a Deadlines list (reading books with a finish-by date) and a one-line year summary.
- Settings is no longer a tab. It opens from a gear button at the top of the Goals tab, as a screen with a Back control. Its content stays the same except that the "Book goals" panel is removed.
- New **month page** (`#/month/YYYY-MM`): previous/next month, "N of G" with one slot per goal book (filled with the cover of a book finished that month, empty slots numbered), bonus books past the goal, Edit goal, and a Past months list with each month's own goal and result.
- New **year page** (`#/year/YYYY`): the year goal (edit here), "N of G", then every book finished that year as a cover grid grouped by month, each with its rating.
- **Each month has its own goal.** The goal is set for the current or a future month; a month that has none yet shows a prompt (prefilled from the last goal). Past months keep the goal they had and show their result. Stored as an optional `settings.bookGoals.months` map; data stays version 2 and old exports stay valid.
- The year goal moves from Settings to the year page (same stored value, `bookGoals.year`).
- The **Shelf** tab and screen are renamed **Books** (label and heading only; the `#/shelf` route and `shelf.js` keep their names).
- Pure functions in `logic.js` for month goals, month slots, past months, the year grid and the deadline list; `validSettings` accepts the new optional key.

Dependencies: ships after today-and-deadlines (Today's month and year rows link to the Goals pages added here; Deadlines rows reuse its per-day need/done figure when present) and calendar-tab (it already swapped Stats for Calendar in the tab bar; this change finishes the bar as Today, Calendar, +, Goals, Books and removes the dead `stats` route entries it left, if any). Each change still ships alone: where the earlier change is missing, this one falls back to the existing `paceNeeded` text and an unlinked Today row (see design).

Out of scope: streak carry-over, a monthly to-read plan, any new stats beyond the calendar and the year cover grid, moving the daily-goal stepper out of Settings (see design), changing finished-book dates.

## Capabilities

### New Capabilities
- `goals-tab`: the Goals tab, month page, year page, deadlines list, Settings gear, Books rename and the navigation that goes with them.

### Modified Capabilities
- `book-goals`: the month goal becomes per month and is set on the month page; the year goal is set on the year page; "Goals in settings" is removed; Today's month row follows the month's own goal.
- `settings`: Settings is reached from the Goals tab and shows no book goals.

## Impact

- Code: new `js/goals.js` (Goals screen, month page, year page; exports `actions`, `submits`); `js/logic.js` (new pure functions, `validSettings`); `js/settings.js` (drop book-goals panel and `books-*` fields, gear target, Back); `js/app.js` (routes `goals`, `month`, `year`, tab map, back rules, pushed routes, handler merge); `js/ui.js` (view fields); `js/home.js` (`bookGoalProgress` consumer only if its shape changes); `js/shelf.js` (heading); `index.html` (nav); `style.css`; `sw.js` FILES.
- Tests: `js/logic.test.js`; new `test/checks/350-goals.js`; updates to `220-goals.js` (fields move), `250-feedback.js`, `310-escape.js`, `210-theme.js`, `260-sync.js`, `280-finishcredit.js` (Settings route/Back), `test/a11y.mjs` (new screens).
- Docs: CLAUDE.md layout and routes.
- Data: none stored in a new version; one optional settings key.
