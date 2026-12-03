# Proposal

## Why

The brief describes the daily moment precisely: tap a book in Currently Reading, type the page (or
the audiobook position) and the minutes, save. Today's sheet lists every book at once with
−1/+1/+10/+25 steps and has no minutes, no audiobook position and no clear Finished. The reader also
reports that the screen jumps when the window opens. This change rebuilds the log window around one
book, on top of the data from `data-model-v2`.

## What Changes

- The log window shows one book. Tapping a book opens it for that book; the central Log button and
  the day bars ask which book first (skipped when only one book is in progress).
- Fields in the brief's order: Date (Yesterday / Today / Other), Page or Current position (audiobooks in
  hours and minutes), Minutes, Save, with Finished clearly visible.
- Shortcuts come from the settings (default +10 / +25 pages, +15 / +30 min for audiobooks) and add
  to the typed position; −1 and +1 go away.
- Minutes are prefilled: for audiobooks with the change in position, for books with the book's pace
  once it has enough entries; always editable, may stay empty.
- The window shows what share of today's goal the entry adds, and, if the book was already logged
  that day, that the new position replaces it and the minutes add up.
- Finished saves the entry and opens the finish recap, whose last button now says "Done".
- The page behind the window no longer moves when it opens.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `reading-log`: log sheet becomes a one-book window; date selection from the Log button and day bars
  asks for the book; new requirements for minutes, audiobook position, shortcuts, goal preview,
  logging the same day again, and a still page behind the window.
- `book-library`: the finish recap ends with "Done" and can be opened from the log window.

## Impact

- `sheet.js` rewritten; small changes in `home.js` (open per book), `recap.js` (Done), `style.css`.
- Uses `logEntry`, `minutesPerUnit`, `entryProgress`, `settings.shortcuts` from `data-model-v2`:
  depends on it being merged into the branch first.
- `test/smoke.html`: log-flow checks rewritten for the one-book window.
- Carries the open iPhone check from `pulse-redesign` (keyboard and Save, Other date picker, recap
  filling the screen) plus the screen-jump check.
