# Proposal

## Why

Their brief (section 9) and their notes on the designs describe the book page: cover, title, author,
format, status and progress; start and finish dates that fill themselves in but can be changed;
after finishing, a rating to a quarter of a star and one note; the book's details above a folded
log; and Resume, Pause, Finish. Today's page has most actions but no dates, no note, whole-star
ratings and an always-open log.

## What Changes

- Header: cover, title, author, format, status label and progress bar.
- Details block above the log: format, total pages or duration, genre, series, source, and Edit book.
- Started (first log by default) and Finished (finish date) with a way to change each.
- Rating in quarter stars (tap a star, then +¼ / +½ / +¾), used on the book page and in the finish
  recap; the shelf shows partial stars. One optional note, written after finishing, editable later.
- The log is folded by default ("Log · 31 entries"), with edit and delete per day as today.
- Actions by status: Reading → Finish, Pause, Log a day; Paused/DNF → Resume, Log a day; Read → Log a day.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `book-library`: book detail layout and dates; rating in quarter stars; a note per book.

## Impact

`detail.js`, `recap.js` (rating control), `ui.js` (star rendering), `shelf.js` only for partial stars,
`logic.js` (`startedOn` override, rating validation already allows quarters), `style.css`, `test/smoke.html`.
Runs in parallel with `shelf-v2` and `reading-log-view`.
