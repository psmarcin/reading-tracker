# Proposal

## Why

Stats shows a fixed 12-week chart, one month calendar and all-time totals. The reader cannot ask "how did
last week go?" or "what did I finish this year?", and audiobook time is invisible next to pages.

## What Changes

- A period switch on Stats: Day, Week, Month, Year (default Week), with previous and next buttons that move
  back in time and never into the future.
- For the selected period: pages read (paper and e-book), audiobook minutes listened, minutes spent, days
  the goal was met out of days in the period, and books finished with their covers.
- A reading versus listening split: pages and minutes side by side, and the share of days with each.
- Month and Year add the top genres and top authors among books finished in the period.
- A chart per period: Week as 7 day bars, Month as day bars, Year as 12 month bars, Day as that day's
  entries. Pages and audio minutes are two separate series.
- The 12-week chart and the month calendar are replaced by the period chart. The Reading log link, the
  estimated finish list and the totals and streak lines stay. Backup stays in Settings.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `reading-stats`: adds the period switch, period figures, period chart, reading versus listening split and
  top genres and authors; removes "Pages per week chart" and "Month calendar".

## Impact

`logic.js` (period functions), `logic.test.js`, `stats.js`, `app.js` (stats event wiring),
`style.css` (own block at the end), `test/smoke.html`. No change to the data shape.
