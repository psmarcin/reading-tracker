## Context

All log paths already compare `L.milestones()` before and after a save and call `celebrate(L.crossed(...))`. The finish sheet queues its card in `view.recapPending`.

## Decisions

- **A today-keyed milestone.** `milestones` adds `day:<today>` when `dayProgress` for today is met. Crossing it is "met now, not met before", so it is once per day, only for today, and past-day edits cannot produce it. Nothing is stored.
- **Ranking.** books 4, day 3, streak 2, pages 1. Page milestones lose to the day card on the same save (the reader still sees them reflected in totals); streak steps are absorbed: the card reads the streak after the save and adds the step's line (`L.STREAK_LINES`) when the count is exactly 7, 30, 100 or 365. A backfill that reaches a streak step without meeting today still shows the streak card as before.
- **Streak count.** `currentStreak(dayProgress(data), today).count`; it counts today because today is a counting day after the save.
- **Card.** Reuses the `#milestone` dialog; the aria-label is "Streak" for this card. A click anywhere on the dialog closes it (also for the other milestone cards). Flame is inline SVG; confetti is eight CSS spans. Animations sit inside `prefers-reduced-motion: no-preference`; with reduce the confetti is hidden.
- **Finish sheet.** The queued key keeps the old rule (books beat everything; otherwise the day card replaces a pages card).
- ponytail: confetti positions are fixed by index, no randomness.
