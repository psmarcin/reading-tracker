## Context

Today (read from the code):

- Tab bar in `index.html:33-40`: Today, Shelf, FAB, Stats, Settings. `render()` in `js/app.js:19-28` maps the route to a screen and the route to the highlighted tab (`app.js:25`). Routes are the first hash segment plus an id (`#/book/ID`).
- Settings (`js/settings.js:49-77`) holds Daily goal, Theme, Book goals, Log shortcuts, Backup and Sync. Book goals are two optional numbers in `settings.bookGoals` (`{month, year}`), read by `L.bookGoalsOf` and `L.bookGoalProgress` (`logic.js:410-422`), validated in `validSettings` (`logic.js:583`), edited by the `books-*` branch of `setField` (`settings.js:115-120`). The month goal is one number for every month, so a past month has no goal of its own.
- Today shows the progress rows (`js/home.js:44-52`); deadlines show only on a book's card and page through `L.paceNeeded` and `needLine` (`logic.js:426`, `ui.js`).
- Back: `book-back` and `log-back` trust `prevRoute` against a list of in-app routes (`app.js:36-41`). Only `book` and `log` slide and show the edge-swipe strip (`app.js:26, ~108`).
- The Shelf screen (`js/shelf.js:30-52`) lists Read books grouped by year or month, using `L.shelf` and `yearSummary`.

## Goals / Non-Goals

**Goals:** one Goals tab with daily goal, month, year and deadlines; per-month book goals with history; Settings behind a gear; Shelf renamed Books.

**Non-Goals:** streak carry-over, to-read plan, new stats, a data version bump, renaming the `shelf` route or module.

## Decisions

1. **Routes.** `#/goals` (the tab), `#/month/YYYY-MM`, `#/year/YYYY`, `#/settings` stays. The tab is highlighted for `goals`, `month`, `year`; Settings highlights none. Month and year pages and Settings are pushed screens: they slide like the book page, show the edge strip, and have a `.back` control (needed by the edge swipe). A new `goals-back` action uses `history.back()` when `prevRoute` is an in-app route, else goes to `#/goals`. `book-back` gains `goals`, `month`, `year` in its trusted list so a book opened from a Deadlines row returns to Goals.
2. **Month goal storage.** `settings.bookGoals` gains optional `months: { 'YYYY-MM': int >= 1 }`. `validSettings` accepts it when absent, rejects bad keys (not `^\d{4}-(0[1-9]|1[0-2])$`) or non-positive-integer values. The existing `month` value stays valid but is no longer written. Effective goal `L.monthGoalFor(settings, ym, today)`: `months[ym]` if set; else the legacy `month` value, only when `ym` is the current month; else none. So an upgrading reader keeps today's goal for this month, past months with no stored goal show their result without a goal, and from next month the reader sets one. A month's goal cannot be changed once the month is over (`L.validateMonthGoal` refuses it); an empty value clears a current or future month's goal. No auto-carry: a month with no goal shows "Set a goal for December" prefilled from the latest earlier goal.
3. **Year goal** stays `bookGoals.year`, now edited on the year page with the same rule as before (empty = off, else whole number >= 1).
4. **Pure functions in `logic.js`** (no DOM, `today` passed in): `monthGoalFor`, `validateMonthGoal`, `setMonthGoal`, `finishedIn(data, prefix)` (books sorted by `finishedOn`, then title), `monthSlots(data, ym, today)` returning `{goal, books, slots, bonus, left, daysLeft}` (`slots` = goal-length list of book or null; `bonus` = books past the goal), `pastMonths(data, today)` (newest first, from the earliest month that has a stored goal or a finished book up to last month, each `{ym, goal, done, bonus}`), `yearGrid(data, year)` (finished books grouped by month), `deadlines(data, today)` (reading books with a target, soonest first, with `paceNeeded` figures). `bookGoalProgress` uses `monthGoalFor`, so Today and the Goals tab agree. `booksFinishedIn` stays the counter.
5. **Screen module.** `js/goals.js` holds the three screens and exports `actions` (gear, month step, edit toggles) and `submits` (`month-goal`, `year-goal`), merged in `app.js` like the other screens, using the `html` tag and its escaping rules from `ui.js`. It is listed in `sw.js` FILES. If it passes ~250 lines, the month and year pages split into their own module (one module per screen).
6. **View state** (`ui.js`): `goalEdit: null | 'month' | 'year'` (an edit form is open), reset by `resetRouteView()`. Month and year come from the route, not from state.
7. **Daily goal stays in Settings.** The card's "Edit" opens `#/settings` (the Daily goal panel is its first panel). This avoids moving the stepper, its message line and the `goal-*` fields now; the card is read-only.
8. **Books rename.** Tab label, `<h1>`, the `aria-label` of the search field and texts that say "Shelf" change to Books. Route `#/shelf`, `shelf.js`, `view.shelfView` and test hashes keep their names, so no stored link or test hash changes.
9. **Deadlines rows** show cover, title, "by D" and the need line. With today-and-deadlines applied they use its `{read, need, done}` so a done book shows "Done for today"; without it they use `needLine`. A row opens the book page.
10. **Settings gear** is a button with `aria-label="Settings"` at the top right of the Goals heading, at least 44px, `touch-action: manipulation`. The Settings screen gains a Back control with the `back` class.

## Risks / Trade-offs

- `validSettings` runs on every app open and import: a too-strict check could set a reader's data aside. Mitigation: only the new optional key is checked, only when present; tests cover old blobs without it and exports with it.
- Changes 1 and 2 also edit the tab bar, Today's goal rows and `book-back`; whichever merges later rebases those lines. The specs here only ADD requirements (plus one REMOVED) so the deltas do not collide with theirs.
- A past month with no stored goal shows no goal: accepted, since the old single value never recorded which month it applied to.
- `months` grows by at most one small entry a month.
- Settings leaving the tab bar makes sync status and backup one tap further; the Today backup reminder still links to Export.
