## Why

The streak and the 7 goal dots show recent days only. The reader wants to see a whole month at a glance: which days met the goal, and what was read on a given day.

## What Changes

- Stats in Month view shows a calendar of the month above the bars: Monday-to-Sunday rows, one cell per day.
- A day that met the goal is filled orange; a day with some reading but under the goal is outlined; days with no reading are plain; future days are faded; today is marked.
- Tapping a past or current day opens Stats in Day view for that date, which already lists that day's entries.
- Previous and next month work as today with the period switch.

No data change. The bars stay.

## Capabilities

### New Capabilities

### Modified Capabilities
- `reading-stats`: adds a month calendar of goal days and tap-to-day.

## Impact

`logic.js` (one pure function for the month's weeks), `logic.test.js`, `stats.js` (calendar panel, tap action), `app.js` (click action), `style.css`, `test/smoke.html`.
