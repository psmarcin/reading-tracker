## Context

Stats already has a Month view (bars per day) and a Day view listing a day's entries (`stats.js`, `periodRange`, `dayEntries`). Goal progress per day comes from `dayProgress` and `isMet` in `logic.js`. The calendar only adds a view of data that already exists.

## Decisions

- **Place:** inside Stats Month view, above the bars, not a new screen or tab. Reuses the period switch and previous/next, and tap-to-day reuses Day view for the entries.
- **Pure function:** `calendarWeeks(goal, month, today)` in `logic.js` returns weeks (Monday first) of 7 places, each `null` (padding) or `{ date, state: 'met'|'some'|'none'|'future', today: bool }`. `some` is progress above 0 and under the goal. Unit tested: padding for a Wednesday 1st, 28/30/31-day months, states, future.
- **Tap:** cells up to today are `<button data-act="cal-day" data-date>`; the action sets the Stats view to `{ kind: 'day', date }` and re-renders (an exported setter in `stats.js`, like `setPeriodKind`). Future cells are plain `<span>`. The existing `setPeriodKind` already keeps the place, so Month after Day returns to that day's month.
- **Look:** 7-column grid (`repeat(7, minmax(0, 1fr))`), square cells at least 2.75rem tall for 44px targets on a 390px screen, day numbers in the numeric face. Met: `--accent` fill with `--accent-text`; some: 2px `--accent-ink` ring; none: `--card2`; future: muted text, no fill; today: outline in `--today`. Contrast 4.5:1 for the numbers in light and dark.

## Risks / Trade-offs

- [Calendar plus bars makes Month view longer] -> accepted; bars still show amounts, the calendar shows goal days. Revisit after the reader uses it.
