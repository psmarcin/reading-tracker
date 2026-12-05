## Context

Open Library's search returns works. With `fields=editions,editions.key,editions.title,editions.cover_i` each work also carries `editions.docs[0]`, the edition that best matches the query. For ISBN 9788365521156 that is `/books/OL47252751M`, "Mroczniejszy odcien magii", with cover 13700441. The search index has no per-edition page count, but the edition record `https://openlibrary.org/books/OL47252751M.json` has `number_of_pages: 408`. Both endpoints send `access-control-allow-origin: *` (checked 2026-12-05).

## Goals / Non-Goals

**Goals:**
- Title, cover and pages of the edition the reader means, when Open Library knows it.

**Non-Goals:**
- Fixing Open Library's data. For example, its title for this edition lacks the "ń".
- Matching Goodreads page counts.
- A language filter. The `lang` search parameter emptied `editions` in testing.

## Decisions

1. **The matched edition comes from the same search request** (more `fields`), not a second search. One request per search, as before. Open Library returns an empty `editions` list unless the work's `key` is among the fields, so `key` is asked for too.
2. **`lookupHits` prefers the edition's title and cover id, and falls back to the work's.** The edition key is kept only when it looks like `/books/OL<digits>M`, so the pick request can only go to an Open Library edition path.
3. **Pages come from one extra request on pick, not per result.** Fetching 8 edition records per search would be 8 requests the reader mostly doesn't need. The list keeps showing the work's median pages.
4. **The edition request runs before the cover, through the same `start`/`stale` guard.** `coverLoad` becomes the whole pick follow-up (edition pages, then cover), so Add waits for both within the 8 s limit per request. A failure or a missing `number_of_pages` keeps the median silently: the field was already filled and stays editable.
5. **Pages are applied only if the form still counts pages when the answer arrives**, so switching to Audiobook in between is safe. ponytail: a page count typed in the second before the answer arrives is overwritten; the request is fast, so this is not guarded.
6. **Audiobooks make no edition request.** Their Total pages holds minutes.

## Risks / Trade-offs

- [A query that matches a work but no particular edition] → the edition docs list is empty, so the result behaves exactly as before.
- [Edition records without `number_of_pages`] → the work's median stays.
