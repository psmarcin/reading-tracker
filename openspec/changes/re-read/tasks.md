## 1. Logic

- [x] 1.1 `validBook` accepts an optional non-empty string `rereadOf`; unit tests: accepted, empty string and number rejected, dangling id accepted
- [x] 1.2 `readsOf`, `canReread`, `rereadBook` in `js/logic.js`; unit tests: chain of three, missing middle, cycle guard, statuses and newest-only, new book fields and the earlier read untouched
- [x] 1.3 `CLAUDE.md` data shape names `rereadOf`; `node --test js/logic.test.js` passes

## 2. Book page

- [x] 2.1 Re-read button on Read and DNF books (`canReread`), handler with cover copy, save, `#/`, toast with Undo
- [x] 2.2 Reads panel when `readsOf` has more than one book; `del-book` relinks the next read
- [x] 2.3 `test/checks/660-reread.js`: re-read a finished book (Today, old entries, rating and note intact, no Re-read on the old read, Reads panel both ways, Read 1 time), re-read a DNF book, photo copied, Undo, delete the middle read; `node test/run.mjs --only reread,bookpage,finish,pause` passes

## 3. Integration

- [x] 3.2 What's new: a `2026.12.21.2` entry in `js/changes.js` for Re-read and the Reads panel; `node --test js/logic.test.js` checks its shape
- [x] 3.1 `node --test test/files.test.js` and `node test/run.mjs --update` pass (axe included); 390px screenshots of both book pages in light and dark look right

## Workflow follow-up

- Close https://git.pshome.pl/psmarcin/reading-tracker/issues/1 after the merge deploys.
- Archive the change after merge.
