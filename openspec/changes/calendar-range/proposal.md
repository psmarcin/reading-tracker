## Why

The reader picked option 3 ("zakres", a range style) from the streak mockups: in the Calendar's Goal view, days in a row with the goal met should read as one streak, like a date-range picker, instead of separate filled squares.

## What Changes

- In Goal view, a run of met days in a month is one soft orange band, with a filled circle at each end of the run. A lone met day is a filled circle.
- A run that goes on over a week edge (Sunday into Monday) gets a rounded cap at the row edge instead of a circle.
- Plain days are bare numbers; "some reading" keeps its outline ring and today its gold ring; the selected day gets a ring.
- Numbers on the band use a new `--band-ink` token (darker orange in light mode, for 4.5:1 contrast).
- Books view is unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `reading-calendar`: "Goal view" describes runs of met days as a band with circles at the ends.

## Impact

- `js/logic.js` (`calendarWeeks` marks each met day's met neighbours), `js/calendar.js`, `style.css`. New check `test/checks/540-calendar-range.js`, a unit test. No data change.
