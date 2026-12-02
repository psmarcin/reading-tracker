# Design

## Context

Data is one JSON blob in `localStorage` (`reading-tracker`), `version: 1`:
books `{id, title, totalPages, startPage, status (reading|finished|abandoned), finishedOn, rating (1-5|null), createdOn}`,
entries `{bookId, date, page}`, one per book per date. Everything derived comes from pure
functions in `logic.js` (pagesByDay, bookLog, currentStreak, milestones, ...). After the module split
(`split-modules`, merged first), storage lives in `store.js`.

Decisions from the brief (canvas "v2 brief" sticky): log and edit the position reached; one entry per book
per day, latest position, minutes add up; audiobook minutes are the change in position; keep the
7-day row, milestones, backup reminder and finish estimates.

## Goals / Non-Goals

**Goals:** version 2 data; goal-based day counting; logic for statuses and pause return ready for
the screens that follow; tests for the brief's scenarios; example data to showcase the new version.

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
- **No upgrade** (decided in review): load and import accept version 2 only; `validateBlob` checks v2.
  Old data in storage goes through the existing set-aside path in `store.js` (kept under
  `reading-tracker-unreadable-<time>`, one alert, start empty); it is never deleted. An old export file
  gets "Not a Reading Tracker export (wrong version)" and nothing changes.
- **Example data**: `test/make-demo.mjs <today> <out>` writes `docs/demo/reading-tracker-demo.json` for a
  chosen day: paperback, e-book and audiobook books; Reading, Read, a paused book due back and a DNF
  book; minutes on entries; one goal change; a goal streak one day short of the 30-day milestone and
  the 10th book of the year one finish away. It validates its output with `validateBlob`.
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
- **UI in this change**: load and import accept version 2 only; home tiles and milestones use goal days; the shelf
  shows "DNF"; nothing else changes on screen.

## Risks / Trade-offs

- Their streak may drop after the update (days under 10 pages, no minutes yet) → this is their rule; say
  so in the release note to them. Minutes input arrives with the log-window change.
- Their current history is lost on update → the reader exports once before updating, as an archive (it cannot
  be imported back); the old data also stays aside in storage, untouched.
- Keeping `totalPages`/`page` names for minutes may confuse later sessions → documented in
  `CLAUDE.md` and next to the fields.
