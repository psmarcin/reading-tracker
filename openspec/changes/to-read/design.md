## Decisions

- **Status value** `'toread'` in `STATUSES`; shown as "To read". Additive: every stored blob stays valid, so no copy-aside path is triggered. `validateBlob` accepts it in `status` and `statusLog`.
- **Add form:** a two-option segment like Format (`name="list"`, values `reading`/`toread`), only when adding, not when editing. A To read book is created with `startedOn: null` and a statusLog entry `{ status: 'toread', on: today }`.
- **Start:** `setStatus(data, id, 'reading', today)`; if `startedOn` is empty it is set to today (check how `startedOf` derives the start and keep it consistent). Then go to Home.
- **Filters:** Home and the log window already use `readingBooks` (status reading), goals and stats count entries and finished books, so they leave To read out without changes; verify the shelf summary and any `status !== 'finished'` checks.
- **Shelf:** a section like Paused/DNF but open (not folded), placed after Currently Reading, rows with a Start button (`data-act="start"`); `data-q` on rows so `filterShelf` works unchanged.
- **Detail:** actions for `toread`: Start reading. Back goes to the Shelf. No Log a day, no Finish by.
