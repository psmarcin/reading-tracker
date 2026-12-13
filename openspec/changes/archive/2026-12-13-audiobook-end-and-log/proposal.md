## Why

Two audiobook bugs. An audiobook logged to its last minute stays in "Reading now" at 100% with "0 h 00 min left": only the log window offers the finish sheet when the end is reached, and a tap on its backdrop (Not finished yet) leaves the book reading with no prompt afterwards. The book page log of an audiobook shows the position under "Page" as raw minutes and the change as "+23", with an inline editor that asks for a page.

## What Changes

- Home: a reading book whose position is at its total shows "At the end · tap to finish" instead of the left line and estimate; tapping that row opens the finish sheet (rating, note, date) instead of the log window. Nothing is finished without the reader's Done. Paper, e-book and audiobooks alike.
- Book page log of an audiobook: the column reads "At", positions show as "5 h 39 min", the Read column as "+23 min". Tapping an audiobook row opens the Calendar's entry sheet (hours and minutes) instead of the page-only inline editor. Paper and e-book rows are unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `reading-log`: a finish prompt on Home for a book at its end; audiobook times in the book page log.

## Impact

- `js/home.js` (row at the end), `js/detail.js` (audio log columns, row opens `entry-edit`). New check `640-audiobook-end.js`. No data change; a reading book already at its end gets the prompt on the next open.
