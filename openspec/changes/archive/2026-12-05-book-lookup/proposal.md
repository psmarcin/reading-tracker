# Proposal

## Why

Adding a book means typing title, author and page count by hand and photographing the cover. Most books are already described in a public catalogue, so the reader should be able to search, pick and correct instead of typing everything.

The request was "Goodreads metadata". Goodreads stopped issuing API keys in December 2020 and its pages cannot be fetched from a browser (no CORS; the app has no backend). This change therefore means "book metadata like Goodreads shows", taken from Open Library.

## What Changes

- The add form gets a search field and a Search button above the book fields. The reader types a title, author or ISBN and submits; nothing is searched while typing.
- Up to 8 results are listed, each with a small cover, title, author, first published year and pages. Tapping one fills title, author, total pages and the cover, then folds the list away. Every filled field stays editable.
- Total pages fill only for Paperback and E-book. With Audiobook selected, only title, author and cover fill (an audiobook's total is a duration).
- Genre, series and source stay manual.
- The picked cover is downloaded, shrunk and stored exactly like a photo from "Choose photo". When it cannot be downloaded the form is still filled and the book can be added without a cover.
- Offline, the lookup says it needs a connection without making a request. "No results", a timeout and a network error each show a plain message. A new search cancels the one before it.
- Adding by hand works exactly as today; the lookup is optional and the edit form does not get it.
- No data shape change: blob version stays 2, `validateBlob` is untouched.

### Privacy

- Only the typed query goes to openlibrary.org. Picking a result with a cover requests that cover image from covers.openlibrary.org, which redirects to archive.org.
- Nothing about the reader is sent: no ids, no library, no settings, no cookies, no referrer.
- Nothing is sent until the reader submits a search.

### Rejected alternatives

- **Goodreads**: no API, no CORS (see above). Not scraped, not proxied through the sync Worker.
- **Google Books**: without a key it answered 429 (checked 2026-12-05); a key in a public static site cannot be kept secret.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `book-library`: new requirements for looking a book up on the add form (search and results, filling the form, the cover, failures, privacy). No existing requirement changes.

## Impact

- `js/add.js`: search form, result list, fill, cover download; new handlers in its `actions` and `submits` maps.
- `js/logic.js` and `js/logic.test.js`: one pure function turning an Open Library answer into result rows, with unit tests.
- `js/ui.js`: one new `view` field for the results on screen.
- `style.css`: search row and result rows.
- `test/checks/550-book-lookup.js`: new browser checks with a stubbed `fetch`; no real network.
- `CLAUDE.md`: the `add.js` line and a note on lookup traffic.
- Not touched: `sw.js` (its fetch handler already ignores other origins, so lookup traffic is network-only and never cached), `js/app.js`, `js/covers.js`, `js/store.js`, `index.html`.
- New external runtime calls, only on the reader's request: `openlibrary.org`, `covers.openlibrary.org` (redirecting to `archive.org`). No key, no dependency, no build step.
