# Proposal

## Why

Their brief (section 8): the shelf shows all books including Currently Reading, can be searched by
title, author and series, groups Read books by year with a Year / Month switch, and keeps Paused and
DNF folded away. Today's shelf has no search, groups by year only, and lists Paused and DNF open.

## What Changes

- Search field at the top: filters every section by title, author or series as the reader types.
- Sections: Currently Reading, Read (grouped by year, or by month with the switch), Paused (folded),
  DNF (folded). The yearly summary stays above.
- Covers carry title and author underneath so search results are readable.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `book-library`: the shelf gains search, the Year / Month switch and folded Paused and DNF.

## Impact

`shelf.js`, `style.css`, `test/smoke.html`. Uses the partial-star helper from `book-page-v2` when
merged after it; until then whole stars.
