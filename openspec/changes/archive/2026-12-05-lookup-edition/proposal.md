## Why

The reader looked up a Polish translation by its ISBN. The lookup filled in the English work's title, "A Darker Shade of Magic", and 400 pages. Open Library has that exact edition: the Polish title, its own cover and 408 pages. The search answer describes the work, meaning all editions together, so the title, cover and page count it gives are the work's: its first title, a typical cover, and the median page count across 17 editions. A reader who owns a translation gets the wrong title, cover and length.

## What Changes

- **The search asks Open Library for the edition that best matches the query.** For an ISBN that is exactly that edition; for a title it is the edition with that title. Open Library returns one such edition with each result.
- **A result shows and fills the matched edition's title and cover**, falling back to the work's when there is no edition.
- **Picking a result reads that edition's page count** with one more request, `/books/<edition>.json`, and puts it in Total pages, for Paperback and E-book only. The work's median stays as the first value and is kept when the edition has no page count or the request fails.
- **Add also waits for this request**, the same way it waits for the cover, within the same 8 s limit.

Nothing else changes: no data shape change, and nothing new leaves the phone besides the edition key Open Library itself gave.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `book-library`: two added requirements (the matching edition's title and cover; its page count on pick) and Add waits for the page count as well as the cover.

## Impact

- `js/logic.js`: `lookupHits` reads the matched edition (title, cover, key); new `editionPages`. Unit tests in `js/logic.test.js`.
- `js/add.js`: search fields, and the edition request on pick.
- New check module `test/checks/560-lookup-edition.js`.
- Pages may still differ by a page or two from other catalogues such as Goodreads (this book: Open Library 408, Goodreads 407). Open Library's data is used as given.
