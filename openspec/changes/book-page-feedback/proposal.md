## Why

First real use on the phone turned up gaps around finishing books and the book page:
- Finishing a book without logging the last stretch credits nothing to that day, so a day with two books finished
  shows 0 pages, 0 minutes and no goal met.
- The finish recap of an audiobook says "Pages" and "about N a day" using minutes.
- Back on a book's page goes by status (Today or Shelf), not to where the reader came from.
- Clearing Started on a book with logged days does nothing visible: the date falls back to the first logged day.
- "Log a day" on every book page and the To read pile add more than they help.

## What Changes

- **Finish logs the rest.** Add to shelf saves an entry at the book's total on the finish date when the last
  position is below it, so the remaining pages or minutes count toward that day's goal, streak and stats. Finished
  cannot be before the last logged day.
- **Audiobook recap** shows time listened (h min) and per day in time, labelled Listened.
- **Back returns to where the reader came from** (Today, Shelf, Stats, Reading log); opened directly it falls back to
  Today for reading books and the Shelf otherwise. The edge swipe follows the same Back.
- **No Log a day on the book page.** Logging stays on Today and the + button.
- **Clearing Started** on a book with logged days says Started follows the first logged day and keeps the field open.
- **BREAKING (UI only): To read removed.** The add form no longer offers it and the Shelf has no To read section. Books
  already saved as To read stay valid, appear in the Paused fold as "not started" with Start, and their page keeps
  Start reading. No data change: `toread` stays a valid status so no saved data or backup becomes unreadable.

## Capabilities

### New Capabilities

### Modified Capabilities

- `book-library`: finish logging, recap for audiobooks, book page actions and Back, Started clearing, To read removal.

## Impact

`js/logic.js` (finish entry, `validateFinished`, `finishStats` for audio), `js/app.js` (recap-done, date-save, Back),
`js/recap.js`, `js/detail.js`, `js/shelf.js`, `js/add.js`, `js/logic.test.js`, `test/smoke.html`, `CLAUDE.md` (toread note).
