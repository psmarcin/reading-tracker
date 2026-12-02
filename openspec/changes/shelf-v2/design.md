# Design

## Context

`shelf.js` renders the summary, "Reading now", Read grouped by year (`L.shelf`), and Paused/DNF lists.

## Decisions

- **Search** filters in place on `input` without re-rendering the field (keeps focus and the iOS
  keyboard): each cover carries a `data-q` with normalised title, author and series
  (`normalize('NFD')` without combining marks, plus ł → l); sections hide when empty.
- **Year / Month** is a two-button switch remembered in memory for the session; month grouping reuses
  `L.shelf` data split by `finishedOn.slice(0, 7)`.
- **Folded** Paused and DNF are `<details>` with counts; they open when a search matches inside.

## Risks / Trade-offs

- Partial stars come from `book-page-v2`; merging shelf-v2 second avoids a conflict in `ui.js`.
