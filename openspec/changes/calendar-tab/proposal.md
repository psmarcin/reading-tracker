## Why

Looking back at reading is spread over two screens: Stats (period switch, charts, totals, a month calendar that only shows goal state) and a separate Reading log list reached from a row on Stats and from the Home goal card. Neither answers the question the reader actually asks: which days did I read, which books, and did I meet the goal. A month calendar with the covers of the books read each day answers it in one glance, and it can also host the day's entries and the way to log a missed day. This is the second of four planned changes (today-and-deadlines, calendar-tab, goals-tab, finish-rating); each ships alone.

## What Changes

- New **Calendar** tab (route `#/calendar`) in the tab bar, in the Stats slot's place on the left of the + button: Today · Calendar · + · Shelf · Settings (goals-tab later swaps Settings for Goals and renames Shelf to Books).
- Calendar has a **Goal | Books** switch and previous/next month buttons.
  - Goal: the month grid as today (met, some reading, none, future), plus a footer with current streak, best streak and days met in the shown month, and the days read this year.
  - Books: each day up to today shows the covers of all books read that day, small and wrapping inside the cell (no "+N" badge).
- Tapping a day up to today selects it and shows a day panel under the grid: the day's goal share, its entries (cover, title, pages or audiobook minutes, minutes spent; tap one to edit or delete it in the existing edit sheet) and a **Log for this day** button that opens the log window for that date.
- **BREAKING (UI only)**: the Stats screen and the Reading log screen are removed, with their route, tab, Home link, Back/edge-swipe/slide handling and `view` fields. Removed views: period switch with Day/Week/Month/Year, period figures and bar charts, reading-versus-listening split, top genres and authors, books-finished covers per period, pages totals, the per-book estimated-finish list on Stats (Home cards already show the estimate). The infinite "newest first" log list is replaced by month navigation plus the day panel.
- Pure helpers only used by Stats are deleted from `logic.js` with their tests (checked per function before deleting); a new pure helper lists the books read on each day of a month.
- No data change: still version 2, no new keys.

## Capabilities

### New Capabilities

- `reading-calendar`: the Calendar tab: month grid in Goal and Books modes, month navigation, the day panel with entries, edit and Log for this day, streak footer.

### Modified Capabilities

- `reading-stats`: the Stats screen requirements (streak figures, estimated finish list, period switch, figures, chart, reading versus listening, top lists, month calendar, open a day) are removed; Totals shrinks to the Home goal progress.
- `reading-log`: the Reading log screen requirement is removed; Edit a logged day moves from "the Reading log" to the Calendar day panel.
- `streak`: Days read this year is shown on the Calendar's Goal view (it was on Stats).
- `book-library`: Back from a book page returns to Today, Shelf or Calendar.
- `offline-app`: edge swipe and the slide transition apply to the book page only (the Reading log is gone).

## Impact

- New `js/calendar.js` (screen, day panel, entry edit sheet moved from `js/log.js`); `js/stats.js` and `js/log.js` deleted; `js/app.js` (routes, tab highlight, Back rules, slide and edge-swipe rules); `js/ui.js` (`view` fields); `js/home.js` (goal card link); `js/logic.js` and `js/logic.test.js`; `index.html` (tab bar); `style.css`; `sw.js` `FILES`.
- Tests: checks 160, 180 and 190 replaced by a new `test/checks/340-calendar.js`; other modules and `test/a11y.mjs` that open `#/stats` or `#/log` are updated.
- `CLAUDE.md` layout and screen-state lists, and `docs/phone-check.md` if it names the removed screens.
- Depends on: **today-and-deadlines** changes the Home goal card; whichever of the two merges second must point the card link at `#/calendar` (this change does it if it lands first; if today-and-deadlines lands first it removes or keeps the link and this change retargets it). Independent of goals-tab and finish-rating, but both touch the tab bar in `index.html`: expect a trivial conflict on the nav lines.
