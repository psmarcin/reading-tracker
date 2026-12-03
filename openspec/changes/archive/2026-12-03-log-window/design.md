# Design

## Context

`sheet.js` today renders one `<dialog>` listing every reading book for one day, with steppers and
`applyLog` saving all changed rows. `home.js` opens it per book (focused row) or from the day bars.
`recap.js` holds the finish recap ("Add to shelf"). After `data-model-v2`: `logEntry` merges the same
day, entries carry minutes, books have `format`, `settings.shortcuts` and `minutesPerUnit` exist, and
`entryProgress` gives an entry's share of a goal.

## Goals / Non-Goals

**Goals:** the brief's one-book flow in 2-3 taps; minutes and audiobook position; settings-driven shortcuts;
a clear Finished; no screen jump.

**Non-Goals:** editing shortcuts or goals (settings change), the reading log screen, timers.

## Decisions

- **One dialog, two steps**: a book list (only when opened from the Log button or a day bar with
  2+ books in progress) and the log form. Same `<dialog>` element, so the keyboard handling and
  backdrop stay in one place.
- **Form order** exactly as in the brief: date chips, position, shortcuts under the position, Minutes,
  goal preview line, then Finished and Save side by side above the keyboard area.
- **Audiobook position**: two numeric inputs (h, min) combined to minutes; total duration bounds it.
- **Shortcuts**: `settings.shortcuts.book` / `.audio`; add to the typed value, else to the current
  position; clamp to the allowed range.
- **Minutes prefill**: audiobooks = position change (a decision during review); books = round(pages read ×
  `minutesPerUnit`) when `minutesPerUnit` returns a value (it needs entries with minutes beyond the
  first); otherwise empty. A typed value is never overwritten by later prefills.
- **Same day**: if an entry exists for the book and date, a line under the date says "Logged today:
  page 120 · 15 min. Saving replaces the page and adds the minutes."; `logEntry` does the merge.
- **Finished**: saves the typed entry if it changed (same validation), then opens the recap with that
  date; recap's final button text becomes "Done".
- **Screen jump** (hypothesis, to confirm on the iPhone): the page behind the dialog scrolls when the
  input focuses and `visualViewport` resizes, and the current `marginBottom` lift moves the sheet.
  Fix: lock page scroll while the dialog is open (`overflow: hidden` on `html`, restore scroll
  position on close), focus the position input with `preventScroll`, and lift the sheet with a CSS
  variable only while the keyboard is up. Accept only after checking on the phone.

## Risks / Trade-offs

- The book list adds a tap for the Log button and day bars → tapping a book stays one tap to the form.
- Pace prefill can be wrong for a book read unevenly → always editable, never overwrites typing.
- The jump fix is a hypothesis → the phone check decides; if it persists, capture a screen recording.
