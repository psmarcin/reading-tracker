## 1. Logic

- [x] 1.1 `calendarWeeks(goal, month, today)` in `logic.js` with unit tests (padding, month lengths, met/some/none/future, today)

## 2. Stats

- [x] 2.1 Calendar panel in Month view above the bars, weekday header, accessible labels; only in Month view
- [x] 2.2 `cal-day` action opens Day view for the tapped date; future days not tappable
- [x] 2.3 Styles in `style.css` for met, some, none, future, today; 44px targets; light and dark contrast

## 3. Verify

- [x] 3.1 Smoke checks: cell states for a seeded month, Wednesday-first padding, tap opens Day view with the entries, Month again returns to that month, no calendar in other views
- [x] 3.2 `node --test logic.test.js` and `node test/run.mjs --update` pass; screenshots at 390px light and dark of Month view
