# Tasks

## 1. Result mapping (logic)

- [x] 1.1 Add `lookupHits(json)` to `js/logic.js` (design decision 3) with unit tests in `js/logic.test.js` for a full doc, missing author / year / pages / cover, a doc without a title, several authors, and malformed input; verify with `node --test js/logic.test.js`

## 2. Search and results on the add form

- [x] 2.1 Add `view.lookupHits` to `js/ui.js` with its reset comment and reset it in `addBook()`; render the search form and `#lookup-out` above the book form on add only (decision 1); verify in `test/checks/550-book-lookup.js` that the add form has the search field and the edit form does not
- [x] 2.2 Add the `lookup` submit handler in `js/add.js`: offline message without a request, abortable fetch with the 8 s timeout, "Searching…", result rows, "No books found", network-error message, blur on submit (decisions 4, 5, 6, 10); verify with 550 checks using a stubbed `fetch` in the app iframe: results list (cover, title, author, year, pages), no results, network error, offline with zero fetch calls, typing alone makes no request, and an earlier slow search never replacing a later one
- [x] 2.3 Style the search row and result rows in `style.css` (`minmax(0, 1fr)`, 2.75rem targets, `touch-action: manipulation`, existing colour tokens); verify with a 550 check that a 120-character title does not make the page wider than 390px, and that the axe pass in `node test/run.mjs` stays clean in light and dark

## 3. Pick, fill and cover

- [x] 3.1 Add the `lookup-pick` action: fill title and author, pages only for page formats, fold the list, message (decision 8); verify with 550 checks: paperback fill with fields still editable, audiobook gets no pages or duration, a hit without pages leaves Total pages alone, genre / series / source untouched
- [x] 3.2 Download the cover through `shrink` into `view.draftCover` (decision 9); verify with 550 checks using a tiny stubbed image: after Add the blob holds the marker and the cover store holds a JPEG data URL, Remove photo works on it, and a failing cover request leaves the form filled, shows the message and Add saves the book with `cover: null`
- [x] 3.4 Add waits for a cover still downloading (design decision 12): "Adding…", at most 8 s, saved once with or without the cover, nothing saved after Cancel; verify with the 550 "slow cover" checks (arrives, fails, double tap, Cancel while waiting)
- [x] 3.3 Verify manual add is unchanged: a 550 check adds a book by hand with `fetch` stubbed to throw and `navigator.onLine` false, and `node test/run.mjs --only addbook,covers,handlers` still passes

## 4. Privacy and offline cache

- [x] 4.1 Verify in 550 that the stub saw exactly one search URL on `openlibrary.org` whose only reader-supplied part is the query, with `credentials: 'omit'` and `referrerPolicy: 'no-referrer'`, and that `sw.js` still skips other origins (decision 11)
- [x] 4.2 Update `CLAUDE.md`: the `add.js` entry (lookup), the `view` field list, and one line that lookup traffic is network-only and sends only the query; verify by reading the diff

## 5. Integration

- [x] 5.1 Run `node --test js/logic.test.js`, `node --test test/files.test.js`, `node test/run.mjs --update` and `node test/run.mjs --only book-lookup`; all pass
- [x] 5.2 Take screenshots at 390px in light and dark of the add form with results and of the form after a pick (stubbed data, made-up titles); check them by eye
- [x] 5.3 Run `openspec validate book-lookup --strict` and the privacy grep on the diff; zero findings

## Workflow follow-up

- Commit on `feature/book-lookup`, push the branch, write the hand-back note. Merging and archiving are the orchestrator's.
