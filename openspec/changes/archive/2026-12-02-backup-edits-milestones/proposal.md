# Proposal

## Why

Three gaps showed up once the Pulse redesign was in daily use. All their data lives on one phone and
backups depend on remembering to export. A wrong page on a past day can only be deleted, not
corrected. And the app notices real achievements (a week in a row, 1,000 pages, the 10th book of
the year) only as numbers, while the design research recommends celebrating exactly such real
milestones.

## What Changes

- Backup reminder: a quiet line on the home screen when the last export is more than 30 days old,
  or when the reader has never exported and has logged on at least 7 days. It has an Export button. Stats
  always shows when the last backup was.
- Edit a logged day: on a book's page, tapping a log row lets their change that day's page, with the
  usual validation and Undo.
- Milestones: a short celebration card when a save or a finished book crosses a streak of 7, 30,
  100 or 365 days, another 1,000 pages read in total, or the 10th, 25th or 50th book finished this year.

Not changing: data format, streak rules, export and import format, logging flow.

## Capabilities

### New Capabilities

- `milestones`: detecting and celebrating streak, page and book milestones.

### Modified Capabilities

- `data-backup`: adds the backup reminder and the last-backup line (new requirements only).
- `reading-log`: adds editing a logged day from the book page (new requirement only).

## Impact

- `logic.js`: milestone detection, pure and tested. `app.js`, `style.css`, `index.html`: reminder
  line, editable log rows, milestone card.
- One new `localStorage` key for the last export date, kept outside the data blob so exports and
  imports are unaffected.
- The `pulse-redesign` change is still open; this change only adds requirements so the two do not
  conflict.
