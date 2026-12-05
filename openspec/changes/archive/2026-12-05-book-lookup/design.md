# Design

## Context

- `js/add.js` renders one `<form data-act="add|edit" class="bookform">`. It keeps the cover as a data URL in `view.draftCover` (with `view.draftEdited`), shrinks a chosen file with `shrink(file)` (240px JPEG) and, on Save, writes it through `Covers.put` so the blob holds only the marker. `refreshCover(form)` redraws the preview.
- `render()` rebuilds the whole screen from `addBook()`, which would wipe typed values, so the form updates itself in place (`refreshCover`, `formatChanged`, `setMsg`).
- `app.js` delegates `submit` by the form's `data-act` and `click` by `button[data-act]`, merging each screen module's `actions` / `submits` maps. `530-handlers` fails on a duplicate key.
- `sw.js` returns early for any request whose origin is not the app's (`url.origin !== location.origin`), so cross-origin requests never touch the cache.
- The add form is an ordinary scrolling page, not a bottom sheet: the `visualViewport` lift (`sheet.js`, `calendar.js`) is not involved.
- Checked live on 2026-12-05: `https://openlibrary.org/search.json` answers with `access-control-allow-origin: *`; `q=<isbn>` finds the book; `fields=` limits the answer; `https://covers.openlibrary.org/b/id/<cover_i>-L.jpg` redirects twice (archive.org) and every hop allows cross-origin reads; `?default=false` gives 404 instead of a blank image.

## Goals / Non-Goals

**Goals:**
- Lookup as an optional helper on the add form, with the smallest diff: no new module, no service worker change, no data change.
- The cover takes the existing photo path end to end.
- No request without an explicit submit; nothing but the query leaves the phone.

**Non-Goals:**
- Lookup on the edit form, barcode scanning, paging beyond 8 results, picking a specific edition.
- Filling genre, series or source (Open Library subjects are too messy to map to the pick lists).
- A second source or fallback when Open Library has no match.
- Caching results or covers for offline use.

## Decisions

1. **A sibling search form, not fields inside the book form.** Forms cannot nest, and Enter in a field inside the book form would submit the book. `addBook()` renders `<form data-act="lookup" role="search">` (search input with `enterkeyhint="search"`, Search button) and `<div id="lookup-out" role="status">` before the book form, only when adding. Alternative: a button with `formnovalidate` inside the book form; rejected because Enter would then add the book.
2. **Everything stays in `add.js`.** The lookup needs `shrink`, `refreshCover` and the form; a separate module would import them back from `add.js` (a cycle) and need a `sw.js` `FILES` entry and an `app.js` merge entry. `add.js` grows from about 140 to about 200 lines. Alternative: `js/lookup.js`; revisit if the lookup grows.
3. **One pure mapper in `logic.js`.** `lookupHits(json)` turns the answer's `docs` into `[{ title, author, year, pages, coverId }]`: skips docs without a title, joins `author_name` with ", ", keeps `first_publish_year`, `number_of_pages_median` and `cover_i` only when they are positive integers, returns `[]` for anything malformed. Unit-tested in `logic.test.js`. The answer is outside data, so every value still goes through `html` escaping.
4. **Request.** `GET https://openlibrary.org/search.json?q=<query>&limit=8&fields=title,author_name,first_publish_year,number_of_pages_median,cover_i` with `credentials: 'omit'` and `referrerPolicy: 'no-referrer'`. One module-level `AbortController`; a new search or a pick aborts the previous request. A timer aborts after 8 s, including the body read. Each request keeps its own controller, and its outcome (answer or failure) is used only if that controller is still the current one and the form is still on screen. This covers a stub or server that ignores the abort, and a body read that fails because a newer search aborted it.
5. **Offline.** `navigator.onLine === false` shows the connection message with no request. `onLine` can be wrongly true, so a failed fetch falls to the network-error message.
6. **Results are drawn in place** into `#lookup-out` with `html`, never through `render()`. Each row is `<button type="button" class="hit" data-act="lookup-pick" data-i="n">` in a `grid-template-columns: auto minmax(0, 1fr)` layout, at least 2.75rem high, with `touch-action: manipulation`. The thumbnail is `<img src=".../b/id/<coverId>-S.jpg" alt="" loading="lazy" referrerpolicy="no-referrer">`, or the generated cover when there is none. Colours use the existing `--text`, `--muted`, `--card2` and `--line` tokens, which already meet 4.5:1. A caption says the results come from Open Library.
7. **State.** `view.lookupHits` (array; "Add form: results of the last search; reset when the form renders") lets the pick handler find its row by index. The controller and timer stay in the module, as the project rule says for handles and timers.
8. **Pick.** Sets `form.title` and `form.author`; sets `totalPages` only when `form.dataset.kind === 'pages'` and the hit has pages; clears `#lookup-out` and shows "Filled in. Check the details." in the book form's message line. A pick overwrites what was typed in those fields: tapping a result is the reader asking for that. If the reader later switches format, `formatChanged` already clears the totals.
9. **Cover.** After filling, when the hit has `coverId`: `fetch('https://covers.openlibrary.org/b/id/<coverId>-L.jpg?default=false', same options)` → `blob()` → `shrink(blob)` → `view.draftCover`, `view.draftEdited = true`, `refreshCover(form)`. The L size lets `shrink` reach its 240px width; M is only 180px. Any failure (HTTP status, network, timeout, not an image) shows "The cover could not be loaded." and leaves the rest filled. The result is dropped if the form is gone or another pick started. `saveBook` is unchanged: it already stores `view.draftCover` in IndexedDB and falls back to inline.
10. **Keyboard.** Submitting the search blurs the field, so the keyboard closes and the results, which are in the page flow right under the field, are visible. Nothing is pinned or autofocused; Add stays in the page flow as today.
11. **Service worker.** No code change. The `550` check asserts that the fetch handler still ignores other origins, so a later edit cannot silently start caching lookup traffic.

12. **Add waits for a picked cover** (an approval condition). `pickHit` keeps the cover download in `coverLoad`; `saveBook` awaits it before reading the fields, with the form marked busy (a second tap is ignored) and its button reading "Adding…". The 8 s limit bounds the wait. If the form is gone after the wait (Cancel, a tab), nothing is saved. Alternative: save at once without the cover; rejected because the reader would have to add the cover again from Edit book.

## Risks / Trade-offs

- [Pages are the median over all editions, not the reader's edition] → the field stays editable and the message asks to check the details.
- [Open Library coverage is thinner for non-English titles and new releases] → "No books found" points back to typing; no second source in this change.
- [Add tapped before the cover has arrived] → Add waits for the download (its button reads "Adding…", at most the 8 s limit), then saves with the cover, or without it if the download failed.
- [Open Library is slow or down] → 8 s timeout and a plain message; manual entry never depends on it.
- [Cover hosts change their CORS headers] → the cover fails softly as in decision 9; thumbnails are plain images and do not need CORS.
- [The cover request goes through archive.org] → stated in the proposal; no cookies or referrer are sent.
- [`alert`-style noise for screen readers] → `#lookup-out` is `role="status"`, so "Searching…", results count and errors are announced politely.

## Migration Plan

No data migration. Rollback is reverting the commit: nothing new is stored, and covers already saved are ordinary cover photos.

## Open Questions

- Whether 8 results are enough in practice; raising `limit` is a one-number change.
- Possible follow-up, not built: a second metadata source for books Open Library lacks (thin on non-English titles and new releases). It must work from the browser without a secret key; Google Books without a key returned 429.
