## Context

Commit 51fac29 removed the Stats screen with `periodStats`, `periodRange`, `dayTotals`, and the `.split` styles. `.pfig` survived in the calendar styles.

## Decisions

- One `statsPanel(kind, date, title)` in `goalpages.js` serves both pages. Same card, same tokens, so it looks like the neighbouring panels.
- Figures: pages read = page change of paper and e-books; min read = entry minutes of those; min listened = audiobook minutes (entry minutes, else position change, as before). Audiobook minutes never count in min read.
- Split bar: share of days with reading versus days with listening, as the old screen did. Key shows pages and days, minutes and days.
- `periodRange` and `periodStats` keep their old names but handle only month and year (ponytail: day and week stay gone). `periodStats` no longer needs `today`, finished books, genres or goal days.
- Past months: `L.PAST_SHOWN = 6`. The list is the months before the viewed month, so stepping back keeps six visible. The rest go in a native `<details class="pastmore">` (no JS, no stored state; a re-render closes it, which is acceptable).
- Colours: `--accent` and `--today` for the bar parts are fills, not text; all text uses existing text and muted tokens, so 4.5:1 holds.

## Risks

None for data. The bar compares days, not minutes, because pages and minutes cannot be added.
