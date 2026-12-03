## 1. Finish

- [x] 1.1 `logic.js`: finishing saves an entry at the total on the finish date when the last position is below it; `validateFinished` refuses a date before the last logged day; unit tests (paperback rest, audiobook with no entries, already at total adds nothing)
- [x] 1.2 Recap numbers for audiobooks in h min, labelled Listened; browser check
- [x] 1.3 Browser check: finish a book at 640/662 today, Stats Day shows 22 pages and the goal met

## 2. Book page

- [x] 2.1 Remove Log a day from the book page
- [x] 2.2 Back returns to the previous screen (in-app history), falls back by status when opened directly; edge swipe uses it; browser check Shelf → book → Back
- [x] 2.3 Clearing Started with logged days keeps the field open with the message; browser check

## 3. To read

- [x] 3.1 Remove the Reading now / To read choice from the add form and the To read section from the Shelf
- [x] 3.2 Existing To read books listed in the Paused fold as "not started" with Start; their page keeps Start reading; `toread` stays valid in `validateBlob`; browser checks updated
- [x] 3.3 `CLAUDE.md` toread note updated

## 4. Finish up

- [x] 4.1 Tests pass; screenshots at 390px light and dark of the recap (audiobook), a read book's page and the Shelf with an old To read book
- [x] 4.2 Phone check of the fixes (moved to docs/phone-check.md)