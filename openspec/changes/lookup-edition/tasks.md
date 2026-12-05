# Tasks

## 1. Logic

- [x] 1.1 `lookupHits` prefers the matched edition's title and cover id, and keeps a validated edition key (decision 2); `editionPages(json)` reads `number_of_pages`; verify with unit tests in `js/logic.test.js`

## 2. Add form

- [x] 2.1 Search asks for `key,editions,editions.key,editions.title,editions.cover_i` (decision 1); verify with a 560 check on the request's `fields`
- [x] 2.2 On pick, for page formats, fetch `/books/<key>.json` before the cover, set Total pages when present, and keep the median otherwise; Add waits for it through `coverLoad` (decisions 3 to 6); verify with 560 checks: edition title and cover in the row, 408 replaces 400, a failed edition request keeps 400, an audiobook makes no edition request, and Add tapped at once saves 408

## 3. Verify

- [x] 3.1 `node --test js/logic.test.js`, `node --test test/files.test.js` and `node test/run.mjs --update` pass, and `openspec validate lookup-edition --strict` passes
