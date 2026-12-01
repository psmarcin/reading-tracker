# Reading Tracker: v1 design

Date: 2026-12-01. Status: draft, awaiting approval.

## Intent

A small, elegant app where one person (the reader) logs how far the reader read each day and sees
their progress and their day streak. The reader reads several books in parallel, during the day and in bed
after switching their phone off, so the reader usually logs last night's reading the next morning.

The plan must stay loose: features are added or changed based on their feedback after the reader uses it.

## Goals

- Log the current page of a book for a given day in a few seconds.
- Show pages read per day, totals over time, and the day streak.
- Several books in progress at once.
- Finished books on a shelf with finish date and rating.
- Works offline on an iPhone, installed to the home screen.
- Data survives a lost phone via manual export/import.

## Non-goals (v1)

- Accounts, login, sync between devices, any backend.
- Audiobooks, movies, series or other media.
- Cover images, ISBN or title lookup. Adding a book by Goodreads or lubimyczytac.pl link is the
  first planned improvement after v1 (see Next).
- Reading goals, reminders, notifications.
- Importing history from another app (revisit once we know which app the reader uses today).
- Android or desktop polish. It should not break there, but iPhone Safari is the target.

## Anti-goals

- A build pipeline, framework or dependency tree to maintain.
- Logging that takes more than: open, type a number, save.
- A streak that breaks because the reader logged a day late.

## Constraints

- iPhone, iOS Safari, installed as a home-screen PWA.
- Hosted on GitHub Pages (HTTPS, static files only), as a project page under a subpath. All
  paths in HTML, manifest and service worker are relative, so the subpath does not matter.
  The repo is public (approved by the author); it holds only code.
- UI language: English, strings inline.
- The reader reads paper books and e-books. Every book is tracked by the page numbers of its "official"
  edition; no percentage or location units.
- No runtime dependencies, no build step. Vanilla HTML, CSS, JS (ES modules).
- All data on the device in `localStorage`.

## Approaches considered

- **A. Plain static page, no build step. Chosen.** Few files, `localStorage`, hand-drawn SVG chart.
  Fastest path to real feedback. Gets awkward past roughly 10 screens; migrate then.
- **B. Vite + Svelte + IndexedDB.** Better structure for growth, but a build pipeline and
  dependencies for a 3-screen, one-user app. The data blob carries over if we move later.
- **C. Homelab backend from day one (e.g. PocketBase).** Solves sync and backup now, but the phone
  must reach the homelab from anywhere, plus login. Against "start simple".

Chosen by the author: A, hosted on GitHub Pages.

## Behaviour

### Home

```
  🔥 12 day streak  · log yesterday to keep it
  ( Yesterday ) ( Today ) ( other… )

  The Name of the Wind
  ████████░░░░░░  312 / 662     [ page ___ ] [Save]

  Atomic Habits
  ███░░░░░░░░░░░   61 / 306     [ page ___ ] [Save]

  [+ Add book]        Shelf · Stats
```

- One card per book in progress, most recently logged first.
- One date switch on top applies to whichever book the reader saves. "other…" opens the native date
  picker (`<input type="date">`), limited to today or earlier.
- Preselected date: Yesterday before 12:00 local time, Today after. The cutoff is a single constant,
  expected to be tuned after a week of use.
- The reader types the page the reader is on. The app never asks for "pages read".

### Logging rules

- One entry per book per date, holding the page the reader ended that day on. Saving again for the same
  book and date overwrites it.
- Pages read for a book on a date = that entry's page minus the page of the previous entry for
  that book (by date), or minus the book's start page if there is none.
- A saved page must be >= the previous entry's page, <= the next entry's page (when backfilling
  between two entries), and <= total pages. Otherwise the save is rejected with a short message.
  Re-reading and going backwards are not supported.
- All dates are local calendar dates stored as `YYYY-MM-DD`. Reading past midnight needs no special
  handling: the reader picks the day it counts for.

### Streak

- A day counts when the pages read that day across all books total more than 0.
- Current streak = length of the run of consecutive counting days that ends on the most recent
  counting day, provided that day is today, yesterday or the day before yesterday. Otherwise 0.
- When that run ends on the day before yesterday (neither today nor yesterday counts yet), the
  number is shown with the nudge "log yesterday to keep it". The nudge disappears once yesterday
  or today counts. Note: logging only today in that state starts a new run of 1, because
  yesterday is then a real gap.
- Longest streak (Stats) = longest run of consecutive counting days, no grace window involved.
- The streak is always derived from the entries, never stored, so backfilling repairs it.

### Adding a book

- Fields: title (required), total pages (required, > 0), current page (optional, default 0).
- Current page is the start page: pages before it never count as read by the tracker.

### Finishing, abandoning

- Saving a page equal to total pages asks "Finished?". Yes moves the book to the shelf with the
  entry's date as finish date and asks for a rating.
- "Mark finished" is also available manually on the book (for books whose last pages the reader skips).
  Finish date defaults to the date of the last entry, editable.
- Rating: 1 to 5 stars, optional, changeable later on the shelf.
- "Abandon" removes a book from home without counting it as finished. Abandoned books are listed
  in their own section below the shelf and can be resumed.

### Shelf

- Finished books, newest finish date first. Each row: title, finish date, rating, start date,
  days it took (first entry date to finish date).
- Count per year as section headers ("2026: 14 books").

### Stats

- Bar chart: pages per day, last 30 days, all books together. Inline SVG, no library.
- Totals: today, this week (Monday to Sunday), this month, all time.
- Current streak and longest streak.

### Book detail

- Reached by tapping a book's title anywhere. Edit title and total pages, list of entries (date,
  page, pages read) with delete per entry, Mark finished, Abandon / Resume, Delete book (confirm).

### Backup

- Export: downloads the whole data blob as a JSON file.
- Import: picks a JSON file, validates its shape, confirms, then replaces all data.
- Lives at the bottom of the Stats page.

## Data

One JSON blob under a single `localStorage` key:

```json
{
  "version": 1,
  "books": [
    { "id": "…", "title": "…", "totalPages": 662, "startPage": 0, "status": "reading",
      "finishedOn": null, "rating": null, "createdOn": "2026-12-01" }
  ],
  "entries": [
    { "bookId": "…", "date": "2026-12-01", "page": 312 }
  ]
}
```

- `status`: `reading`, `finished` or `abandoned`.
- Pages per day, streaks and totals are all computed from `entries`, never stored.
- Future, not built: other media = a `type` field on a book and a unit other than pages; sync =
  pushing this same blob to a homelab endpoint.

## Structure

- `index.html`, `style.css`, `app.js` (UI and storage), `logic.js` (pure functions: pages per
  day, streak, totals, validation), `sw.js`, `manifest.webmanifest`, icons.
- `logic.js` has no DOM or storage access and takes "today" as an argument, so it is testable.
- Tests: one `logic.test.js` run with `node --test`, covering deltas, backfill, streak edges
  (morning gap, broken streak) and validation. No test framework, no UI tests.
- Deployed by GitHub Pages straight from the `main` branch root.

## Left to the builder

- Visual design: simple and elegant, follows system light/dark, large tap targets, one-handed use.
  Expect revisions after first feedback.
- Navigation mechanics between Home, Shelf, Stats and Book detail (hash routes or show/hide).
- Service worker caching strategy, as long as the app opens offline and a new deploy reaches the
  phone without their doing anything special.
- App name, icon, id generation, exact wording of messages.

## Next (not in v1)

- Add a book by pasting a Goodreads or lubimyczytac.pl link. Checked 2026-12-01: both book pages
  expose title and `numberOfPages` in their HTML, but neither allows cross-origin reads, so this
  needs a small fetch helper (candidate: Cloudflare Worker). Whether either site blocks such a
  helper is unverified. Manual entry stays as fallback.

## Open

- Details of the app the reader uses today, still being gathered; may reshape screens.
