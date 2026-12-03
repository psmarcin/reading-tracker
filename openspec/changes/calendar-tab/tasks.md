## 1. Logic

- [ ] 1.1 Add `booksByDay(data, month)` in `js/logic.js` (pure, `{date: [book]}` in `data.books` order, only days with an entry) and cases in `js/logic.test.js`: two books one day, audiobook included, a month boundary, a month without entries
- [ ] 1.2 Delete Stats-only helpers after grepping callers in `js/` and `test/` (`periodRange`, `shiftPeriod`, `periodStats`, `periodSeries`, `topCounts`, `totals`, `PERIODS`, and any helper only they used), with their tests; keep `dayEntries`, `calendarWeeks`, `monthDays`, `addMonths`, `daysReadInYear`, `longestStreak`, `estimatedFinish`; run `node --test js/logic.test.js`

## 2. Calendar screen

- [ ] 2.1 Create `js/calendar.js`: month header with previous/next (limits per design decision 5), Goal | Books switch, grid from `L.calendarWeeks` and `L.booksByDay`, Goal footer (streak, best streak, days met this month, days read this year), exports `calendar()` and `actions` (`cal-mode`, `cal-step`, `cal-day`); every stored value through `html`
- [ ] 2.2 Day panel: goal share with check when met, entries from `L.dayEntries` (cover, title, pages or audiobook minutes, minutes spent), empty state, **Log for this day** calling `openSheet({ date })`
- [ ] 2.3 Move the entry edit sheet (`dlgEntry`, `entry-edit`, `entry-save`, `entry-delete`, `entry-close`, keyboard lift) from `js/log.js` into `js/calendar.js` unchanged; delete `js/log.js` and `js/stats.js`
- [ ] 2.4 `js/ui.js`: remove `view.period` and `view.logShown`, add `calMonth`, `calDay` (route-scoped) and `calMode` (session), each with its reset comment; update `resetRouteView` and the `logEditing` comment
- [ ] 2.5 `style.css`: Calendar styles (mode switch, grid cells, extra-small cover wrap, selected day, today marker, day panel, footer); remove the Stats rules (`.pseg`, `.pfig`, `.pchart`, `.pbars`, `.paxis`, `.split*`, `.statfin`, `.logrow`, `.logday`) and reuse `.mday`/`.mcal*` where they fit; contrast at least 4.5:1 in light and dark

## 3. Routing and tab bar

- [ ] 3.1 `index.html`: nav order Today · Calendar · + · Shelf · Settings, Calendar icon and label, remove the Stats link
- [ ] 3.2 `js/app.js`: import `calendar.js` instead of `stats.js`/`log.js`, route `calendar`, tab highlight, merge handler maps, Back rules (`calendar` replaces `stats`/`log`, delete `log-back`), edge-swipe strip and slide only for `book`
- [ ] 3.3 `js/home.js`: point the goal card link at `#/calendar` (coordinate with today-and-deadlines, see proposal)
- [ ] 3.4 `sw.js` `FILES`: add `js/calendar.js`, remove `js/stats.js` and `js/log.js`; `node --test test/files.test.js` passes

## 4. Browser checks

- [ ] 4.1 Create `test/checks/340-calendar.js`: tab present and highlighted, Goal cell states, first weekday, future cells not tappable, aria labels, Books mode shows every cover of a four-book day, mode kept after opening the log window, month steps and their limits, day panel entries and goal share, Log for this day opens the window with that date, edit sheet save, invalid value message, delete and Undo, `#/stats` and `#/log` fall to Today, Back from a book page returns to Calendar
- [ ] 4.2 Delete `test/checks/160-readinglog.js`, `180-stats.js`, `190-calendar.js` after moving their valid checks; retarget the other modules that open `#/stats` or `#/log` (`020-finish`, `040-pause`, `130-home`, `150-shelf`, `240-toread`, `250-feedback`, `270-quality`, `290-native`, `300-reduce`, `310-escape`, `motion`) and `test/a11y.mjs` (Calendar replaces Stats and Reading log in both themes)
- [ ] 4.3 `node --test js/logic.test.js`, `node --test test/files.test.js` and `node test/run.mjs --update` pass

## 5. Docs and handoff

- [ ] 5.1 Update `CLAUDE.md` layout (`calendar.js` replaces `stats.js` and `log.js`; screen list) and the screen-state list (`calMonth`, `calDay`, `calMode`); update `docs/phone-check.md` if it names the removed screens
- [ ] 5.2 Screenshots at 390px, light and dark: Goal mode, Books mode with a busy day, a past month, day panel with two entries, empty day, entry edit sheet
- [ ] 5.3 `openspec validate calendar-tab --strict` passes
