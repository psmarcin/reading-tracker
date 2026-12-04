## Why

Three problems from the reader's feedback on the iPhone app:

- Tapping the empty Finish by field opens the date popover, iOS picks today at once and the page re-renders, which closes the popover. She has to tap again to choose a date.
- The Log (+) button shimmers in dark mode.
- The Books summary ("N books this year, X pages") adds audiobook minutes to the page count, and counts only pages after the start position.

## What Changes

- Finish by, the pause-until date and the log window's Other day save or validate on change but do not re-render (or close their sheet) while the date input still has focus; the re-render runs once on blur.
- The Log button's accent-coloured halo becomes a small neutral shadow in both themes.
- "Pages" in the Books summary means the full length of finished paper and e-books. Finished audiobooks add "N h listened" (minutes under one hour), left out when 0.

## Capabilities

### Modified Capabilities

- `book-goals`: Finish by keeps the picker open (MODIFIED).
- `book-library`: Shelf summary pages and listened time (MODIFIED).
- `offline-app`: Log button shadow (ADDED).

## Impact

`js/ui.js` (`whenBlurred`), `js/detail.js`, `js/sheet.js`, `js/logic.js` (`yearSummary` gains `minutes`, `pages` changes meaning), `js/shelf.js`, `style.css`, tests. `goals.js` uses only count and rating, unaffected. No data shape or version change.
