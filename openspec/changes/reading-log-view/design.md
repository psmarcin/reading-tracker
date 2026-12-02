# Design

## Context

Entries are `{bookId, date, page, minutes}`; `editEntry`, `deleteEntry`, `bookLog`, `entryProgress`,
`dayProgress` exist in `logic.js`. Book pages already edit rows inline (`detail.js`).
Canvas: `#artboard-v2-reading-log`, `#artboard-v2-edit-entry`.

## Decisions

- **Screen** `#/log` in a new `log.js`; days from `dayProgress` keys merged with entry dates, newest
  first; page size 30 kept in memory, reset on leaving.
- **Per-entry read amount** from `bookLog` (pages, or minutes of position for audiobooks).
- **Edit** opens a small sheet (`<dialog>`) like the canvas: position reached (h + min for audiobooks)
  and minutes, Delete and Save; save via `editEntry` with the usual toast and Undo.
- **Entry points**: a "Reading log" row at the top of Stats; the Home goal card becomes a button.

## Risks / Trade-offs

- `home.js` is touched only for the goal card tap; no other change in this wave edits it.
