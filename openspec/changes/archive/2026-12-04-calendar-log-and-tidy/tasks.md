## 1. Goals

- [x] 1.1 Remove the "Edit ›" link from the daily goal card in `js/goals.js`; drop the unused `.ghd .edit` rule if nothing else uses it
- [x] 1.2 Update `test/checks/350-goalstab.js` (no Edit link; gear only)

## 2. Reading log

- [x] 2.1 Add `logShown` to `view` and route state in `js/ui.js`
- [x] 2.2 Export `entryRow` from `js/calendar.js`; add `js/log.js` (`logScreen`, `log-more`, `log-back`); add it to `sw.js` FILES
- [x] 2.3 `js/app.js`: route `log`, pushed screen, Calendar tab marked, merge actions, `log-back` and `book-back` allow-lists
- [x] 2.4 "Reading log ›" row on the Calendar tab; styles in `style.css`
- [x] 2.5 Update `340-calendar.js` (old `#/log` check), `test/a11y.mjs`; add `test/checks/400-calendarlog.js`

## 3. Add book

- [x] 3.1 Books heading row with "+ Add book" (44px) in `js/shelf.js`
- [x] 3.2 Remove the button from Today; add one to the empty-state welcome block in `js/home.js`
- [x] 3.3 Update `130-home.js` and any other check that relied on `a.add` on Today; cover Books and empty Today in `400-calendarlog.js`

## 4. Wrap up

- [x] 4.1 Update the layout paragraph in `CLAUDE.md`
- [x] 4.2 Run logic, files and browser checks; screenshots at 390px light and dark (Goals, Calendar, Reading log, Books)
