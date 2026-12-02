# Design

## Context

`stats.js` renders a 12-week bar chart, a month calendar with its own month state, the estimated finish list
and totals. Everything derived is computed from entries in `logic.js`; nothing is stored.

## Decisions

- **Period state** is `{ kind, from }` in memory, default Week of today, reset when leaving Stats (as the
  month state was). Switching kind keeps the reader's place: it uses the period containing the earlier of
  the current period's last day and today. Next is disabled when the shown period contains today; previous
  is disabled when the period starts on or before the first entry.
- **Pure functions** in `logic.js`: `periodRange` (Monday weeks, real month lengths, calendar year),
  `shiftPeriod`, `dayTotals` (per date: pages, audio minutes, minutes spent), `periodStats`,
  `periodSeries`, `dayEntries`, `topCounts`.
- **Definitions.** Pages are paper and e-book position changes. Audio minutes are the audiobook entry
  minutes, or the position change when empty (same as `countedOn`). Minutes spent are the entry minutes of
  all books. Goal-met days use `dayProgress` and `isMet`. The day count of the current period stops at
  today, so "3 of 4 days" is not diluted by days to come.
- **Chart.** Pages and minutes have different units, so they are two bar series drawn as two small charts
  (the minutes chart only when the period has audio), each scaled to its own maximum. Month shows an axis
  label every 7 days; Year shows month initials. Day replaces bars with that day's entry list.
- **Split bar** shows pages and minutes side by side with the number of days with each out of the days in the
  period; the bar itself divides in the ratio of those two day counts. No pages-to-minutes conversion.
- **Top lists** count books finished in the period by `genre` and `author`, skipping empty fields; top 5,
  ties by name. Shown for Month and Year.
- The old totals and streak lines, estimated finish list and Reading log link are untouched.

## Risks / Trade-offs

- Month charts have up to 31 bars; at 390px each is about 8px wide, which is readable but not tappable. Bars
  are read-only, labelled through a text summary for screen readers.
- Removing the calendar drops the at-a-glance month intensity view; the Month bars cover the same data.
