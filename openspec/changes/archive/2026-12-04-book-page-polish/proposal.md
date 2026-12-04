## Why

- The audiobook log window asks for a timer and a Minutes field, but listening time follows from the position change (the daily goal already counts audiobooks by it).
- On the book page a long title makes the cover sit at the bottom of a very tall header.
- A cover photo gets the same padding as a generated cover, so it shows a light frame and its bottom is cut off in several places.
- The book page log hides the minutes spent that were entered for an entry.

## What Changes

- `js/sheet.js`: audiobooks get no Minutes field and no timer row; saving an audiobook entry stores `minutes: null`. Paper and e-book keep both.
- `js/detail.js`, `style.css`: the cover aligns to the top of the title block; a long title (over 40 characters) uses a smaller size.
- `style.css`: cover photos fill their box with no padding in every place covers render; generated covers keep theirs.
- `js/detail.js`: the book page log shows entered minutes in a Min column (paper and e-book only; audiobooks already read in minutes).
- New check `test/checks/460-bookpolish.js`; existing checks that assumed the audiobook Minutes field or timer are adjusted.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `reading-log`: audiobook log window without minutes and timer; minutes in the book page log.
- `book-library`: book page header layout; cover photos without a frame.

## Impact

`js/sheet.js`, `js/detail.js`, `style.css`, `test/checks/`. No data change: an audiobook entry saved earlier with minutes keeps them.
