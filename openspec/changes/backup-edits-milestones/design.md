# Design

## Context

Static PWA, one JSON blob in `localStorage`, derived figures from pure functions in `logic.js`.
Export uses the share sheet or a download (`app.js` `export`). The book page lists entries with a
delete button per row. Saves and finishes already go through `saveSheet` and `recap-done`, which
take a snapshot for Undo.

## Goals / Non-Goals

**Goals:** fewer lost-data risks, fixable mistakes, small moments of reward. All offline.

**Non-Goals:** automatic backups or sync, editing several days at once, badges or a trophy screen,
notifications.

## Decisions

- **Last export date** in its own `localStorage` key `reading-tracker-exported` (`YYYY-MM-DD`).
  Written when the share sheet resolves or the download link is clicked. Kept out of the blob so an
  export never contains its own timestamp and an import does not pretend a backup happened.
- **Reminder rule** is a pure function `backupDue(lastExport, days, today)` returning
  `{ due, days }`; constants 30 days and 7 reading days, marked as tunable.
- **Edit a logged day**: the log row becomes an inline numeric input with Save and Cancel. Validation
  reuses `validatePage` for that date (its bounds already ignore the entry itself). Saving uses
  `upsertEntry` and the existing toast with Undo. Reaching the last page this way does not open the
  finish recap; finishing stays an explicit action.
- **Milestones** as `milestones(data, today)` returning keys like `streak:30`, `pages:2000`,
  `books:2026:10`. `crossed(before, after)` = keys in after but not before; the card shows the
  biggest by a fixed order (books, streak, pages). Compared around each save and each finish, so
  nothing is stored and Undo plus redo celebrates again (acceptable).
- **Card**: reuses the full-screen recap dialog styles (one card, big number, one line, Continue),
  shown after the save closes the sheet; after a finish it waits until the recap is done.

## Risks / Trade-offs

- The share sheet can resolve without the file really being saved (unverified on iOS) → the
  reminder may go quiet too early; acceptable, the line on Stats stays visible.
- Celebrations can feel like pressure → no streak-loss messages, one card at a time, only real
  milestones, short copy.
- Every 1,000 pages may come round monthly → fine for now; raise the step if it feels frequent.
