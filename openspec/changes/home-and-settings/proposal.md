# Proposal

## Why

Their brief puts Currently Reading first on Home, as a sideways row, with the streak and today's goal
progress below it and a clearly visible Add book. The daily goal and log shortcuts now exist in the
data (`data-model-v2`) but cannot be changed anywhere, and the home bar chart still adds audiobook
minutes to page totals.

## What Changes

- Home: Currently Reading as a horizontal, swipeable row of covers at the top; below it one card with
  today's goal progress (ring and the measure that counts), the streak, and the last 7 days as goal
  dots (met, open yesterday, today); a clearly visible "+ Add book". The page-total hero and tiles go.
- Settings (new tab): daily goal in pages and minutes (applies from today), the two log shortcuts for
  books and for audiobooks, and backup (export, import, last backup) moved here from Stats.
- Navigation: Today, Shelf, central +, Stats, Settings, so the + sits in the middle.

## Capabilities

### New Capabilities

- `settings`: changing the daily goal and log shortcuts, and where backup lives.

### Modified Capabilities

- `reading-log`: in-progress books on Home become a sideways row.
- `reading-stats`: the 7-day card and home tiles become the goal card with 7 goal dots.
- `data-backup`: the last-backup line moves from Stats to Settings.

## Impact

`home.js`, new `settings.js`, `stats.js` (backup moves out), `index.html` (nav), `app.js` (route),
`sw.js` FILES, `style.css`, `test/smoke.html`. Uses `setGoal`, `dayProgress`, `settings.shortcuts`.
Runs in parallel with `add-book-v2` and `pause-and-statuses`; touches different screens.
