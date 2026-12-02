# Proposal

## Why

The reader can set a daily goal but has no way to aim at a number of books over a month or a year, or to see
what a book needs per day to be done by a chosen date. Both are simple to derive from data the app already holds.

## What Changes

- Settings: "Books per month" and "Books per year", each off by default or a whole number of at least 1.
- Home: under the goal card, one line and a thin bar for each goal that is on ("2 of 3 books this month",
  "14 of 24 this year"); nothing when both are off.
- Book page: a "Finish by" date for a reading book (today or later, or cleared). When set, the page and the book's
  Home card show the daily amount needed ("18 pages a day to finish by 31 Dec"; audiobooks in minutes). A passed
  date on an unfinished book says "Target passed".
- Data: `settings.bookGoals = { month, year }` and `book.target`, both optional so existing data and exports stay valid.

## Capabilities

### New Capabilities

- `book-goals`: monthly and yearly book goals, the Finish by target and the daily amount it implies.

### Modified Capabilities

- `reading-log`: the in-progress book on Home also shows the daily amount when it has a target.

## Impact

`logic.js` (pure functions, `validateBlob`), `settings.js`, `home.js`, `detail.js`, `app.js`, `style.css`,
`test/smoke.html`, `logic.test.js`, `CLAUDE.md` data shape. No version bump: missing fields mean off.
