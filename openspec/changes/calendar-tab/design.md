## Context

Observed today (file:line on `main`):

- `index.html:34` tab bar: Today, Shelf, + (FAB), Stats, Settings. `app.js:21` routes `stats` to `Stats.stats` and `log` to `Log.logScreen`; `app.js:25` maps routes to tabs; `app.js:23` shows the edge-swipe strip for `book` and `log`; `app.js:36-40` Back rules name `stats` and `log`; `app.js:87` slides only for `book` and `log`.
- `stats.js` (87 lines) builds the whole Stats screen from `L.periodRange/periodStats/periodSeries/shiftPeriod/topCounts/totals/dayEntries/estimatedFinish/calendarWeeks`. Its month calendar (`stats.js:29-36`) already renders goal states from `L.calendarWeeks` (`logic.js:263`), with a `cal-day` action.
- `log.js` has the Reading log list (`log.js:20-31`) and the entry edit sheet `dlgEntry` (`log.js:35-92`, validated by `L.validatePage`, saved by `L.editEntry`, deleted by `L.deleteEntry`, with Undo toast). The sheet is the part worth keeping.
- `home.js:33` the goal card links to `#/log`. `sheet.js:244` `log-day` already opens the log window for a given date (`openSheet({ date, fromBar: true })`).
- `ui.js:61-63,73` `view.period`, `view.logShown`, `view.logEditing`; `resetRouteView` resets `period` and `logShown`.
- Of the logic helpers, `periodRange`, `shiftPeriod`, `periodStats`, `periodSeries`, `topCounts`, `totals`, `PERIODS` and `daysReadInYear` callers outside `stats.js` and tests: none found by grep (`daysReadInYear` and `longestStreak` have only the Stats caller too, but are kept, see decision 4). `dayEntries`, `calendarWeeks`, `monthDays`, `addMonths`, `weekStart`, `bookLog`, `dayProgress`, `isMet`, `estimatedFinish` (used by Home, `home.js:12`) stay.

Reference designs: B-calendar-books, B-calendar-goal and B-calendar-nov (light and dark, 390px). Where they differ from the decisions below (the "+1" badge in Books mode, the "7 / 10 min" share in the day panel) the decisions win.

## Goals / Non-Goals

**Goals**
- One screen to see which days were read, which books, and whether the goal was met, with the day's entries and the way to log that day.
- Keep every capability of the Reading log that matters: editing and deleting an entry with Undo, and reaching any past day.
- Delete the Stats screen and the Reading log code, not hide it.

**Non-Goals**
- No new stats, charts or totals. Year cover grid, month goals and deadlines list belong to goals-tab.
- No change to the data shape, logging rules or the log window.
- No streak carry-over, no history import.

## Decisions

1. **Tab bar order.** Calendar takes the left side: Today · Calendar · + · Shelf · Settings. goals-tab then replaces Settings by Goals and renames Shelf to Books in place, reaching the agreed final order without moving Calendar again. Alternative (Calendar in Stats' old slot, Today · Shelf · + · Calendar · Settings) means goals-tab has to reorder; rejected.
2. **Books mode shows all covers.** The cell holds the covers of every book read that day as extra-small covers in a wrapping flex row (two per row at 390px); a busy day makes its row taller (grid rows are `auto`). No "+N". Order: `data.books` order, so a book keeps its place across days. A pure helper `booksByDay(data, month)` returns `{date: [book]}` for the month; audiobooks and paper books are treated the same.
3. **Day panel replaces the Reading log, in place.** Tapping a day up to today sets `view.calDay` and re-renders; the panel sits under the grid. It shows the share of that day's goal as a percent with a check when met (the Reading log's wording, not "7 / 10 min", because a day can mix pages and minutes), the entries via `L.dayEntries`, and **Log for this day** reusing `openSheet({ date })`. An entry row opens the existing edit sheet; the sheet code moves unchanged from `log.js` to `calendar.js` (same ids `entry`, same actions `entry-edit`, `entry-save`, `entry-delete`, `entry-close`), so its checks keep their selectors. Default selection: today when the current month is shown, otherwise none. Future days are plain, not tappable (as now).
4. **Goal footer and what is dropped.** Footer: current streak (`L.currentStreak`), best streak (`L.longestStreak`), days met in the shown month, and one small line "N days read in YYYY" (`L.daysReadInYear`) so the streak spec's "Days read this year" keeps a home. Totals (week, month, year, all time), period figures, bar charts, split bar, top genres and authors, books finished per period and the Stats estimated-finish list are dropped without replacement. Pages totals still feed page milestones, which do not depend on the screen.
5. **Month navigation.** Previous is disabled in the month of the first entry (or the current month when there are no entries); next is disabled in the current month. Both move one month and clear `calDay`. Entries older than the first month cannot exist, so no day is unreachable.
6. **Screen state.** In `view` (`ui.js`): remove `period` and `logShown`; add `calMonth` ('YYYY-MM' or null for the current month) and `calDay` (date or null), both reset by `resetRouteView()`; add `calMode` ('goal' | 'books'), kept for the session like `shelfQuery` so returning from the log window or a book page keeps the mode. `logEditing` stays (comment updated).
7. **Routing.** `#/calendar` is a tab route, not a pushed screen: no slide, no edge-swipe strip. `#/stats` and `#/log` are not redirected: unknown routes already fall to Today (`app.js:21`), and the app is an installed PWA with no external links to them. Back from a book page: the `prevRoute` lists in `app.js:37,40` replace `stats`/`log` by `calendar`; the `log-back` action is deleted. Home's goal card link (`home.js:33`) points to `#/calendar`.
8. **Logic cleanup rule.** For each helper in the Stats-only list above, grep callers (including `test/`) before deleting; a helper with another caller stays. `calendarWeeks` is extended only if needed; otherwise it is untouched and `booksByDay` is separate, keeping both pure and clock-free (`today` passed in).
9. **Tests.** New `test/checks/340-calendar.js` (gap numbering; 330 belongs to today-and-deadlines). It absorbs the still-valid checks of `160-readinglog` (edit, delete, Undo, validation messages, sheet keyboard lift) and `190-calendar` (cell states, first weekday, future cells, aria labels) against the new screen; `180-stats` is deleted. Modules that only navigate through `#/stats` or `#/log` are retargeted (see tasks).

## Risks / Trade-offs

- **Loss of views.** The reader loses period charts, totals and top lists. Accepted by decision (calendar and year cover grid are the only retrospective views). The data is untouched, so a later change can bring a view back.
- **Tall rows in Books mode.** Many covers in a cell make that week row tall. Covers are extra small and wrap; verify at 390px with a four-book day in light and dark.
- **Accessible names.** Cells must keep an `aria-label` that contains the visible text (axe label-content-name-mismatch): date, state or number of books, today.
- **Merge order.** Both this change and today-and-deadlines touch `home.js`; goals-tab and this change both touch `index.html` nav and `app.js` route maps. Conflicts are small and mechanical.
- **Back stack.** The log window, entry sheet and book page open from the Calendar; `calDay` and `calMonth` reset on route change, so coming back from a book page shows the current month again. Acceptable for now; revisit if it annoys (not in scope).
