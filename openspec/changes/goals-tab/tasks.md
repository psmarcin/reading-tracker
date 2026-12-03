## 1. Logic (js/logic.js, js/logic.test.js)

- [ ] 1.1 Add `monthGoalFor(settings, ym, today)`: `months[ym]`, else legacy `month` for the current month only, else null. Tests: set, unset, legacy current month, legacy past month
- [ ] 1.2 Add `validateMonthGoal(raw, ym, today)` and `setMonthGoal(settings, ym, n)` (empty clears; past month refused; 0, 2.5, text refused; returns new settings, never mutates). Tests for each
- [ ] 1.3 Add `finishedIn(data, prefix)`, `monthSlots(data, ym, today)` (goal, slots, bonus, left, daysLeft; no goal gives no slots) and `pastMonths(data, today)`. Tests: partial, met, bonus, no goal, month with no goal in the middle, finishes before any goal
- [ ] 1.4 Add `yearGrid(data, year)` (finished books by month, newest first, finish order inside) and `deadlines(data, today)` (reading books with target, soonest first, passed ones included). Tests, including a paused book with a target being left out
- [ ] 1.5 Make `bookGoalProgress` use `monthGoalFor`; update its tests
- [ ] 1.6 Extend `validSettings` for optional `bookGoals.months` (key pattern, value positive integer); tests for old blob without it, valid map, bad key, bad value, and `validateBlob` round trip

## 2. Screens (js/goals.js, js/ui.js, js/settings.js, js/app.js, js/shelf.js, index.html, style.css, sw.js)

- [ ] 2.1 Create `js/goals.js` with the Goals screen: daily goal card (read-only, Edit links to Settings), month card, year card, Deadlines list, year summary line, gear button; every stored value through `html`
- [ ] 2.2 Month page (`#/month/YYYY-MM`): prev/next, slots, bonus, Edit goal form (`month-goal` submit, message line via `setMsg`), no-goal prompt with suggestion, Past months list
- [ ] 2.3 Year page (`#/year/YYYY`): goal figures and bar, Edit goal form (`year-goal`), cover grid by month with ratings (`starDisplay`), covers link to the book page
- [ ] 2.4 `ui.js`: add `view.goalEdit` with a reset comment and put it in `routeState()`
- [ ] 2.5 `app.js`: routes `goals`, `month`, `year`; tab map (`goals`, `month`, `year` highlight Goals; `settings` none); merge `Goals` handlers; `goals-back` action; add the new routes to the `book-back` trusted list; make `settings`, `month`, `year` pushed routes (slide, edge strip)
- [ ] 2.6 `settings.js`: remove the Book goals panel, `BOOKGOALS`, `goalField` and the `books-*` branch of `setField`; add a Back control with class `back`; keep Daily goal first
- [ ] 2.7 `index.html` nav: Today, Calendar, Log button, Goals, Books (new Goals icon); `shelf.js` heading and search label say Books; grep the app for remaining user-facing "Shelf" text
- [ ] 2.8 `style.css`: slots, bonus badge, cover strip, deadline rows, gear button; Pulse tokens only, 44px targets, text contrast 4.5:1 light and dark, `touch-action: manipulation`
- [ ] 2.9 `sw.js` FILES: add `js/goals.js`; run `node --test test/files.test.js`
- [ ] 2.10 If today-and-deadlines is merged, make Deadlines rows use its need/done figure and make Today's month and year rows link to `#/month/...` and `#/year/...`; otherwise leave Today alone

## 3. Browser checks

- [ ] 3.1 New `test/checks/350-goals.js`: tab bar order and no Settings tab; gear opens Settings and Back returns; Settings has no book-goal fields; month page slots, bonus, past months, prev/next limit; set, clear, invalid and past-month goal; legacy single goal; year page grid with ratings, goal edit; Deadlines order and open book; Books label; stored values escaped (a title with markup)
- [ ] 3.2 Update `220-goals.js` (goal fields move to the month and year pages; Home rows follow the month's goal), `250-feedback.js` (Books heading, Back to Goals from a book), `310-escape.js`, and the Settings-route checks in `210-theme.js`, `260-sync.js`, `280-finishcredit.js` if the tab or Back changes break them
- [ ] 3.3 `test/a11y.mjs`: add Goals, a month page and a year page, light and dark; fix serious or critical findings (aria-labels on cover links must contain the visible text)

## 4. Docs and handover

- [ ] 4.1 Update CLAUDE.md: layout (`goals.js`, routes, tab bar, Settings from the gear, Books name), data shape (`bookGoals.months`)
- [ ] 4.2 Run `node --test js/logic.test.js`, `node --test test/files.test.js`, `node test/run.mjs --update`; take 390px screenshots in light and dark of Goals, month page (with bonus), year page, Settings; walk an old-data upgrade by hand
