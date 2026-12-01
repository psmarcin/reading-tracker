# Design

## Context

Greenfield repo. One user on an iPhone, app installed to the home screen. Full background and the
approaches that were weighed are in `docs/superpowers/specs/2026-12-01-reading-tracker-design.md`.
The author chose a plain static page on GitHub Pages.

## Goals / Non-Goals

**Goals:**
- Ship the smallest thing the reader can use daily, then iterate on their feedback.
- Zero dependencies, zero build step; deploy = push to `main`.
- All derived numbers (pages per day, streaks, totals) computed from entries by pure, tested functions.

**Non-Goals:**
- Sync, backend, accounts, other media, metadata lookup (link import is the next change).
- UI test automation, component abstractions, i18n.

## Decisions

- **Files at repo root**: `index.html`, `style.css`, `app.js` (UI + storage), `logic.js` (pure
  functions), `sw.js`, `manifest.webmanifest`, `icons/`. ES modules, no bundler. Alternative
  (Vite + Svelte) rejected for now: tooling cost with 4 screens and one user.
- **Storage**: one JSON blob under one `localStorage` key:
  `{version: 1, books: [{id, title, totalPages, startPage, status, finishedOn, rating, createdOn}], entries: [{bookId, date, page}]}`.
  `status` is `reading | finished | abandoned`; dates are local `YYYY-MM-DD` strings. Data is a few KB
  even after years, so IndexedDB buys nothing. Export/import is this same blob. `version` exists so a
  later shape change can migrate.
- **Nothing derived is stored**: pages per day, streaks, totals, current page, start date all come
  from `entries`. Backfills and deletions then need no fix-up code.
- **`logic.js` takes `today` (and the hour, for date preselect) as arguments**: no `Date.now()`
  inside, so streak and preselect edges are testable. Date math on `YYYY-MM-DD` strings via UTC
  dates to avoid DST off-by-one.
- **Tests**: `logic.test.js` with `node --test` and `node:assert`. No framework, no `package.json`
  needed. UI verified by hand on the phone.
- **Screens**: Home (log), Shelf, Stats, Book detail, switched by `location.hash`; rendering is
  plain functions that rebuild the current screen from the blob after every change.
- **Native controls first**: `<input type="date" max=today>`, `<input inputmode="numeric">`,
  one `<dialog>` for finish + rating, native `confirm()` for delete and import, `<progress>`.
  Chart is inline SVG rects. The finish dialog acts on its form's `submit` event, not the dialog
  `close` event, which did not fire reliably in headless testing.
- **Date preselect cutoff** is one constant (`12`), expected to be tuned.
- **Service worker**: stale-while-revalidate over a fixed list of app files. Opens offline, and a
  new deploy is picked up on the next open after one online open. Alternative (cache-first with
  manual version bump) rejected: forgetting the bump strands their on an old version.
- **Paths**: all relative (`./`), manifest `start_url` and `scope` are `./`, so the GitHub Pages
  project subpath needs no configuration.
- **Export** uses the share sheet (`navigator.share` with a file) when available, which is the
  dependable path in an iOS home-screen app, and falls back to a Blob download link; **import** uses `<input type="file">`, validates shape
  (version, arrays, required fields, entries reference existing books) before replacing.

## Risks / Trade-offs

- iOS may clear storage of a site that is not installed to the home screen → the reader installs it first;
  export exists as backup. Exact current iOS eviction rules are unverified.
- Home-screen app and Safari tab have separate storage on iOS (unverified on their iOS version) →
  tell their to add data only in the installed app.
- No sync: phone loss since the last export loses data → accepted for v1; sync is a later change.
- Stale-while-revalidate shows a new version one open late → acceptable.
- Vanilla JS re-rendering gets unwieldy if screens multiply → migrate to a small framework then;
  the data blob carries over unchanged.
- GitHub Pages on a free plan needs a public repo (unverified for this account) → author accepted
  a public repo.
