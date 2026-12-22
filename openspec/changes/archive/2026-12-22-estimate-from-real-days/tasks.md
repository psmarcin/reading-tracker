## 1. Estimate

- [x] 1.1 Unit tests first: new book (3 days, not 12), next morning without an entry, days without reading inside the span, a book older than 14 days, first log only, a catch-up first log corrected by the next reading day, a first log over 14 days old shows none
- [x] 1.2 `pace` divides by the book's own days in the window; the first entry is used only until there is a later reading day; `ESTIMATE_MIN_READING_DAYS` goes away
- [x] 1.3 Existing pace tests updated where the expected number changes on purpose

## 2. Checks

- [x] 2.1 `130-home.js`: a book started 4 days ago shows "150 left · about 3 days"; a book with one log shows an estimate
- [x] 2.2 Entry in `js/changes.js` for the release day
- [x] 2.3 Full runs pass; screenshots at 390 in light and dark
