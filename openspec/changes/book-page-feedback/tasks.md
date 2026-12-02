## 1. Finish

- [ ] 1.1 `logic.js`: finishing saves an entry at the total on the finish date when the last position is below it; `validateFinished` refuses a date before the last logged day; unit tests (paperback rest, audiobook with no entries, already at total adds nothing)
- [ ] 1.2 Recap numbers for audiobooks in h min, labelled Listened; browser check
- [ ] 1.3 Browser check: finish a book at 640/662 today, Stats Day shows 22 pages and the goal met

## 2. Book page

- [ ] 2.1 Remove Log a day from the book page
- [ ] 2.2 Back returns to the previous screen (in-app history), falls back by status when opened directly; edge swipe uses it; browser check Shelf → book → Back
- [ ] 2.3 Clearing Started with logged days keeps the field open with the message; browser check

## 3. To read

- [ ] 3.1 Remove the Reading now / To read choice from the add form and the To read section from the Shelf
- [ ] 3.2 Existing To read books listed in the Paused fold as "not started" with Start; their page keeps Start reading; `toread` stays valid in `validateBlob`; browser checks updated
- [ ] 3.3 `CLAUDE.md` toread note updated

## 4. Finish up

- [ ] 4.1 Tests pass; screenshots at 390px light and dark of the recap (audiobook), a read book's page and the Shelf with an old To read book
- [ ] 4.2 Phone check of the fixes
