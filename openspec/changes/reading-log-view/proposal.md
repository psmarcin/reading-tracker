# Proposal

## Why

Their brief (sections 4 and 10): entries must be editable and deletable from a Reading log view, not
only from each book's page. For v1 that view is a plain list of logged days showing which books the reader
read; calendars come later.

## What Changes

- New Reading log screen: days newest first, each with its goal share (met or not) and its entries
  (cover, title, pages or minutes read, minutes spent), 30 days at a time with "Show older".
- Each entry can be edited (position reached and minutes, absolute) or deleted, with Undo.
- Reached from Stats ("Reading log") and by tapping the goal card on Home.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `reading-log`: editing a logged day is also possible from the Reading log, including minutes; a
  new Reading log screen.

## Impact

New `log.js` (route `#/log`), `stats.js` (link), `home.js` (goal card tap), `app.js` (route), `sw.js`
FILES, `test/run.mjs` APP_FILES, `style.css`, `test/smoke.html`.
