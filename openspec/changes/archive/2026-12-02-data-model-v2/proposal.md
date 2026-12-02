# Proposal

## Why

Their v2 brief (docs: canvas page "v2 brief", decisions recorded there) changes what a day of reading
means: a streak day is now a day that meets a daily goal of X pages or Y minutes, entries carry
minutes, books gain a format (paper, e-book, audiobook), author and other details, and books can be
paused or marked DNF. Every later v2 change (log window, add book, home and settings, pause,
book page, shelf, reading log) builds on this data. This change lays that foundation once, in one
session, before the parallel work starts.

## What Changes

- Stored data moves to format version 2. Data in the old format is not converted: on first open
  the app starts empty and keeps the old data aside, untouched, and old export files are rejected.
  **BREAKING**: their current history does not carry over.
- An example data file in the new format, to showcase the new version.
- Books gain: author, format, details (genre, series, source, cover reference), rating in quarter
  stars, a note, an optional start date, status history, and pause fields. Status "abandoned" becomes
  "DNF"; a new "paused" status exists in the data (its screens come with the pause change).
- Entries keep the position reached (page, or minutes into an audiobook) and gain minutes. Logging
  the same book twice on one day keeps one entry: the latest position, minutes added together.
- Settings live in the data: the daily goal history and the log shortcuts.
- Daily goal: each entry counts by pages or minutes, whichever is closer to the goal; a day's entries
  add up; a day is met at 100%. Each day uses the goal that applied on that day. Default 10 pages
  or 10 minutes.
- Streak, longest streak, days read this year and streak milestones count goal-met days instead of
  days with any pages. **BREAKING** for their current numbers: days with fewer than 10 pages and no
  minutes no longer count.
- Reading pace (finish estimates, and later the minutes prefill) leaves out each book's first entry.

Not in this change (each comes in its own change): the new log window, minutes and audiobook input,
settings screen, add/edit book form, pause screens, book page, shelf and reading log screens.

## Capabilities

### New Capabilities

- `daily-goal`: the pages-or-minutes goal, per-entry and per-day progress, goal history.

### Modified Capabilities

- `streak`: counting days become goal-met days; days read this year follows.
- `reading-log`: entries carry minutes; same book and day merge.
- `data-backup`: export includes settings and new fields; import accepts the new format only.
- `offline-app`: data in the old format is set aside and the app starts empty.

## Impact

- `logic.js` (validation, goal and streak functions) and `logic.test.js`: most of the work.
- `store.js` / `app.js`: load and import accept version 2 only; the rest of the UI keeps working with
  the new fields and shows "DNF" instead of "Abandoned".
- `test/make-demo.mjs` and `docs/demo/reading-tracker-demo.json`: example data.
- `test/smoke.html`: seeds and streak checks updated for goal-based days.
- `CLAUDE.md`: data shape notes.
