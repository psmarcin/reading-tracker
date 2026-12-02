# Design

## Context

Data is one JSON blob in `localStorage` (`reading-tracker`), `version: 1`:
books `{id, title, totalPages, startPage, status (reading|finished|abandoned), finishedOn, rating (1-5|null), createdOn}`,
entries `{bookId, date, page}`, one per book per date. Everything derived comes from pure
functions in `logic.js` (pagesByDay, bookLog, currentStreak, milestones, ...). After the module split
(`feature/split-modules`, merged first), storage lives in `store.js`.

Decisions from their (canvas "v2 brief" sticky): log and edit the position reached; one entry per book
per day, latest position, minutes add up; audiobook minutes are the change in position; keep the
7-day row, milestones, backup reminder and finish estimates.

## Goals / Non-Goals

**Goals:** version 2 data with in-place upgrade and v1 import; goal-based day counting; logic for
statuses and pause return ready for the screens that follow; tests for their scenarios.

**Non-Goals:** any new screen or form (log window, settings, add/edit book, pause, book page, shelf,
reading log); covers storage (add-book change); minutes prefill UI (log-window change).

## Decisions

- **Blob v2**:
  ```
  { version: 2,
    settings: { goals: [{ from: null|'YYYY-MM-DD', pages: 10, minutes: 10 }],
                shortcuts: { book: [10, 25], audio: [15, 30] } },
    books: [{ id, title, author: '', format: 'paper'|'ebook'|'audio', totalPages, startPage,
              status: 'reading'|'finished'|'paused'|'dnf', pausedUntil: null|'YYYY-MM-DD',
              statusLog: [{ status, on: 'YYYY-MM-DD', until?: 'YYYY-MM-DD' }],
              startedOn: null, finishedOn, rating: null|0.25..5 in 0.25 steps, note: '',
              genre: '', series: null|{ name, no }, source: '', cover: null, createdOn }],
    entries: [{ bookId, date, page, minutes: null|number }] }
  ```
  - **Names kept, not renamed**: `totalPages` and `page` hold minutes for audiobooks. Renaming every
    use across the app buys nothing for one reader; a comment in `logic.js` and `CLAUDE.md` says so.
  - Status `finished` keeps its name and is shown as "Read"; `abandoned` becomes `dnf`.
  - `goals`: ordered by `from`; the first has `from: null` and covers all earlier days. Changing the
    goal appends `{ from: today }` (replacing an entry already dated today).
- **Upgrade** `migrate(blob)`: v1 → v2 fills defaults (format paper, author '', minutes null, settings
  default, statusLog from the current status dated `createdOn`/`finishedOn`), `abandoned` → `dnf`.
  Pure, idempotent on v2, used by load and by import. `validateBlob` validates v2 only; import
  migrates first.
- **Goal logic** (`daily-goal` spec): `goalOn(settings, date)`; `entryProgress(entry, read, book, goal)`
  = `max(read / goal.pages, minutes / goal.minutes)`, audiobooks `minutes ?? read` over `goal.minutes`
  only; `dayProgress(data)` → `{date: fraction}`; counting days = progress >= 1. `currentStreak`,
  `longestStreak`, `daysReadInYear`, `milestones` and `backupDue` take the counting-days map instead
  of pages-by-day (they already take a `days` map; the map's meaning changes, the functions barely do).
  `pagesByDay` stays for page totals and charts.
- **Logging**: `logEntry(data, bookId, date, page, minutes)` merges (latest page, minutes summed,
  null + n = n); `editEntry` sets both. `applyLog` (current all-books sheet) uses `logEntry`.
- **Pace**: `pace`/`estimatedFinish` skip each book's first entry; `minutesPerUnit(data, book)` for the
  later prefill, also skipping it.
- **Statuses**: `setStatus(data, bookId, status, today, until)` appends to `statusLog`;
  `returnPaused(data, today)` → `{ data, returned: [bookIds] }` for books whose `pausedUntil <= today`.
  Called on load by the pause change; here only built and tested.
- **UI in this change**: load migrates and saves; home tiles and milestones use goal days; the shelf
  shows "DNF"; nothing else changes on screen.

## Risks / Trade-offs

- Their streak may drop after the update (days under 10 pages, no minutes yet) → this is their rule; say
  so in the release note to their. Minutes input arrives with the log-window change.
- Upgrade bugs could lose data → migration is pure and tested on their demo file and a v1 export;
  load keeps the unreadable-data safety (parks the raw blob) and never overwrites before a successful
  migration.
- Keeping `totalPages`/`page` names for minutes may confuse later sessions → documented in
  `CLAUDE.md` and next to the fields.
