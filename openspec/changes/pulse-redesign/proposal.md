# Proposal

## Why

The reader should want to open the tracker every day, not just tolerate it. Design research
(`docs/reports/Reading tracker UX best practices.md`) produced three directions; the author picked
**Pulse**: the week is the hero, big numbers, quick logging, and a small celebration when a book is
finished. It keeps the evidence-backed basics: forgiving streak, neutral missed days, undo instead of
confirmation.

## What Changes

- New look in the Pulse palette: navy with coral in dark mode, white with coral in light mode, heavy
  system-font numerals, floating tab bar with a central Log button.
- Home: a hero card with pages read in the last 7 days and seven tappable day bars; tiles for today,
  streak and days read this year; books with a generated cover, percent, pages left and an estimated
  finish.
- Log sheet lists every book in progress for one chosen day, with −1 / +1 / +10 / +25 steppers and a
  typeable page; saves every changed book at once. Tapping a day bar opens it for that day.
  **BREAKING** for the reader's habit: replaces the one-book sheet with a book-pick step.
- Undo after saving instead of only a confirmation line.
- Finishing a book shows a three-card recap (finished, numbers, rating) instead of a small dialog.
- Shelf leads with this year's count, pages and average rating over a grid of covers.
- Stats: pages per week for 12 weeks, a month calendar, estimated finish per book, existing totals,
  streaks and backup. The 30-day pages-per-day chart is removed.
- New derived figures: days read this year (never resets), reading pace, finish recap numbers.

Not changing: stored data shape, streak rules, validation rules, backup format, offline behaviour.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `reading-log`: home book list, log sheet for all books, day selection from day bars, undo.
- `reading-stats`: home hero and tiles, weekly chart, month calendar, estimated finish; 30-day chart removed.
- `streak`: days read this year; gentle wording for missed days.
- `book-library`: finish recap, shelf summary, generated covers, first-run screen.
- `offline-app`: Pulse palette in light and dark, navigation with a central Log button.

## Impact

- `app.js`, `style.css`, `index.html` largely rewritten; `logic.js` gains pure functions with tests.
- `manifest.webmanifest` and theme-color meta tags change colour.
- Existing data in `localStorage` keeps working; no migration.
- Carries over the two on-device checks left open by the archived `core-reading-tracker` change.
