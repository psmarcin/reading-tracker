## 1. Logic

- [ ] 1.1 Remove `finishStats` from `js/logic.js` and its test "finish stats for the recap" from `js/logic.test.js`; confirm with `rg finishStats` that nothing else uses it.

## 2. Finish sheet

- [ ] 2.1 In `js/recap.js` drop `step`, `recap-next` and steps 1-2; render one sheet (cover, title, rating, note, finish date, Done, Not finished yet) with the existing actions `recap-rate`, `recap-note`, `recap-done`, `recap-cancel`; remove unused imports.
- [ ] 2.2 Keep Done behaviour: status, `finishRest`, rating, note, milestone queue, "Added to shelf" toast with Undo; keep the `close` handler that shows the pending milestone.
- [ ] 2.3 `style.css`: style the sheet like the log window sheet; delete `.dots`, `.recap-tiles` and other rules only the numbers card used (check `.recap-title`; keep `.recap-big` and `.recap-actions` for the milestone card).
- [ ] 2.4 `index.html`: update the dialog label if needed. Confirm `sw.js` FILES and the deploy `cp` line need no edit (no module added or removed) with `node --test test/files.test.js`.
- [ ] 2.5 `CLAUDE.md` layout: describe `recap.js` as the finish sheet and milestones.

## 3. Tests

- [ ] 3.1 Update `test/checks/020-finish.js`, `070-logwindow.js`, `080-milestones.js`, `140-bookpage.js`, `230-timer.js`, `250-feedback.js`: remove `recap-next` clicks and the numbers assertions (including the audiobook "Listened" checks, replaced by a check that finishing an audiobook still credits the missing minutes).
- [ ] 3.2 New module `test/checks/360-finishsheet.js`: one sheet opens from all three entry points; no numbers card; rating (quarter steps) and note saved; date default and the before-last-logged-day refusal; Not finished yet and Escape keep the book reading and keep a saved entry; Undo restores; the tenth-book milestone shows after the sheet closes.
- [ ] 3.3 Run `node --test js/logic.test.js`, `node --test test/files.test.js` and `node test/run.mjs --update` (axe included).

## 4. Check by eye

- [ ] 4.1 Screenshots of the finish sheet at 390px in light and dark, with the keyboard-open layout reasoned through (Done reachable inside the sheet); text contrast at least 4.5:1.
