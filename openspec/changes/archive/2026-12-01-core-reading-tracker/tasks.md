# Tasks

## 1. Logic and tests

- [x] 1.1 Create `logic.js` with date helpers (add days, week start Monday, month start) on `YYYY-MM-DD` strings and `logic.test.js`; verify `node --test` passes including a DST-boundary case
- [x] 1.2 Implement pages-read derivation per book and per day across books (start page, backfill between entries); verify tests cover the three delta scenarios in `specs/reading-log`
- [x] 1.3 Implement page validation (not below previous, not above next, not above total, whole number); verify tests cover both rejection scenarios and a valid backfill
- [x] 1.4 Implement current streak with grace and nudge flag, and longest streak; verify tests cover all five current-streak scenarios and the longest-streak scenario in `specs/streak`
- [x] 1.5 Implement totals (today, week, month, all time), last-30-days series and date preselect by hour; verify tests cover the week-boundary scenario and the 08:00 / 15:00 preselect cases
- [x] 1.6 Implement import validation of the data blob; verify tests accept a valid blob and reject a wrong version, missing fields and entries pointing at unknown books

## 2. App shell and log screen

- [x] 2.1 Create `index.html`, `style.css`, `app.js` with load/save of the blob in `localStorage` and hash navigation between Home, Shelf, Stats and Book detail; verify by serving locally (`miniserve --index index.html .`) that each route renders and data survives a reload
- [x] 2.2 Build the add-book form (title, total pages, optional current page) with validation; verify a new book appears on Home and an incomplete form is rejected
- [x] 2.3 Build Home: streak line with nudge, date switch (Yesterday / Today / other with native picker, no future dates, preselect by hour), one card per reading book sorted by most recently logged, page input and save with validation message, today and week totals; verify the scenarios in `specs/reading-log` by hand in the browser
- [x] 2.4 Style for iPhone: system light/dark, large tap targets, numeric keyboard on page input, safe-area insets; verify in Safari responsive mode in both appearances

## 3. Library

- [x] 3.1 Implement finish flow: prompt when saved page equals total, manual "Mark finished" with editable finish date, optional 1-5 star rating dialog; verify the three finish scenarios and both rating scenarios in `specs/book-library`
- [x] 3.2 Implement abandon and resume; verify the book leaves and returns to Home with entries intact
- [x] 3.3 Build Shelf: finished books grouped by year with counts, newest first, with finish date, rating (editable), start date, days taken, and an Abandoned section; verify with books finished in two different years
- [x] 3.4 Build Book detail: edit title and total pages (not below highest logged page), entries list with pages read and per-entry delete, delete book with confirmation; verify deleting an entry recalculates the next entry's pages read and deleting a book removes it from stats

## 4. Stats and backup

- [x] 4.1 Build Stats: inline SVG bar chart of the last 30 days, totals, current and longest streak; verify numbers match the log for a hand-entered week of data
- [x] 4.2 Implement export (JSON file download) and import (file picker, validation, confirmation, replace) at the bottom of Stats; verify the round-trip, invalid-file and cancelled scenarios in `specs/data-backup`

## 5. PWA and deploy

- [x] 5.1 Add `manifest.webmanifest`, icons (including apple-touch-icon) and iOS meta tags with relative paths; verify Chrome DevTools Application panel reports a valid manifest
- [x] 5.2 Add `sw.js` with stale-while-revalidate over the app files and register it; verify the app loads with the network disabled in DevTools after one online load
- [x] 5.3 Add a short `README.md` (what it is, how to run tests, how to serve locally, how deploy works); verify the documented commands run as written
- [x] 5.4 Create the public GitHub repo, push `main`, enable GitHub Pages from the branch root; verify the Pages URL serves the app over HTTPS
- [ ] 5.5 On the iPhone: Add to Home Screen, add a book, log a page, reopen in airplane mode, then deploy a visible change and confirm it arrives after two opens; verify all scenarios in `specs/offline-app`

## 6. Usability polish

- [x] 6.1 Keep a half-typed page number when the screen rebuilds (date tap, returning to the app); verify the smoke check "typed page survives date tap"
- [x] 6.2 Third date chip reads "Other…" until a different day is picked, then that day ("Fri 27 Nov"); verify the smoke check "other date selected"
- [x] 6.3 Save button names the target day ("Save · yesterday"); verify the smoke check "save button names the day"
- [x] 6.4 Show percent and pages left on each card; verify "0 / 612 · 612 left" after adding a book
- [x] 6.5 Fold the book edit form behind an "Edit title or pages" toggle so the log comes first; verify edit still saves and rejects totals below the logged page

## 7. Home summary and log sheet

- [x] 7.1 Home: today / this week / this month strip and last-7-days dots (yesterday marked open when unlogged); verify the smoke checks "strip and week" and "week dots"
- [x] 7.2 Book rows open the log sheet for that book; "Log reading" asks which book first when 2+ are in progress; verify the smoke checks "row opens sheet" and "pick step"
- [x] 7.3 Sheet page step: big page input with live "+N pages", day shown with a change link that opens Yesterday / Today / Other…, save closes the sheet and confirms on home; verify the smoke checks for preview, rejection keeping the sheet open, and the toast
- [ ] 7.4 On the iPhone: keyboard opens with the sheet and does not cover the Save button; Other… opens the native date picker

## Workflow follow-up

- Hand the phone to their for a week, collect feedback, tune the noon cutoff.
- Archive the change once the reader is using it.
- Next change: add a book by Goodreads or lubimyczytac.pl link.
