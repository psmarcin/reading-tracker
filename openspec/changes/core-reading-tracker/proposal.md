# Proposal

## Why

One reader (the reader) wants a quick way to log how far the reader read each day, across several
books, and to see their progress and day streak. The reader usually logs last night's reading the next
morning, which existing habits and apps handle poorly. Nothing exists yet; this change delivers the
first usable version so their feedback can drive what comes next.

## What Changes

- New installable, offline-capable web app for iPhone (home-screen PWA), hosted on GitHub Pages.
- Log the current page of a book for today, yesterday or any past date; pages read are derived.
- Several books in progress at once; add a book by hand (title, total pages, optional current page).
- Day streak that tolerates logging yesterday's reading the next day.
- Finish a book (with 1-5 star rating) or abandon it; shelf of finished books by finish date.
- Stats: pages per day for the last 30 days, totals, current and longest streak.
- Export and import of all data as a JSON file.

Out of scope: accounts, sync, backend, other media types, cover or metadata lookup (adding a book
by Goodreads or lubimyczytac.pl link is the next planned change), goals, reminders.

## Capabilities

### New Capabilities

- `reading-log`: recording the page reached per book per day, date selection, and derived pages read.
- `streak`: current and longest day streak derived from the reading log.
- `book-library`: adding, editing, finishing, rating, abandoning and deleting books; the shelf.
- `reading-stats`: pages-per-day chart and totals over time.
- `data-backup`: export and import of all app data.
- `offline-app`: installability, offline use and on-device persistence.

### Modified Capabilities

None.

## Impact

- New static files at the repo root (HTML, CSS, JS, manifest, service worker, icons). No
  dependencies, no build step.
- New public GitHub repository with GitHub Pages serving the `main` branch.
- Source design: `docs/superpowers/specs/2026-12-01-reading-tracker-design.md`.
