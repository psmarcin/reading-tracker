## Why

Three small gaps in the current tabs. The Goals tab has two buttons that open Settings (the gear and the daily card's "Edit ›"). The Reading log, a day-by-day list of everything logged, went away with the Stats tab and is missed. "+ Add book" sits at the bottom of Today although it is a library action.

## What Changes

- Goals: remove the "Edit ›" link from the daily goal card; the gear stays the one way to Settings. The card stays read-only.
- Calendar: add a "Reading log ›" row on the Calendar tab that opens a pushed screen at `#/log`: every logged day, newest first, with the day's books, amounts and goal share; an entry opens the existing entry edit sheet. The screen slides, has a Back control and edge swipe, and the Calendar tab stays marked.
- Books: move "+ Add book" into the Books heading row (heading left, button right). Today keeps an Add book button only in its empty state (no book being read).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `goals-tab`: the daily goal card no longer links to Settings.
- `reading-calendar`: Reading log screen reachable from the Calendar; old address now opens the log.
- `book-library`: Add book lives on the Books tab; first run keeps its invitation on Today.

## Impact

- New `js/log.js` (listed in `sw.js` FILES), edits to `app.js`, `ui.js`, `goals.js`, `calendar.js`, `home.js`, `shelf.js`, `style.css`, `CLAUDE.md`.
- Tests: new `test/checks/400-calendarlog.js`; `130-home.js`, `340-calendar.js`, `350-goalstab.js` and `test/a11y.mjs` adjusted.
- No data shape change, no logic.js change (`bookLog`, `dayProgress` already exist).
