## Why

Four small rough edges are left after the four-change redesign (today-and-deadlines, calendar-tab, goals-tab, finish-rating):

- The log window's deadline line keeps saying "to stay on track" after the day's need is met. `todayLine` (js/sheet.js:116-122) prints "Today 4 / 2 pages to stay on track for 16 Dec", while the Today row already shows the same state as done with a check (js/home.js:17, `p.done`). The two screens disagree.
- A Finish by date can only be set after the book exists, on the book page (js/detail.js:23-26). The add form (js/add.js:30-65) has no such field, so a reader who adds a book with a deadline in mind has to add it, open it and set the date.
- Opening the finish sheet paints the focus ring on its close button. `openRecap` calls `showModal()` (js/recap.js:33), which focuses the first focusable element, the × in the header (recap.js:44), and `:focus-visible` draws the 2px accent outline (style.css:57).
- Setting the position in the log window means typing a number or jumping with the +10/+25 chips. There is no way to nudge it by one, so an off-by-one (a page too far, a minute short) needs the keyboard. iOS steppers have − and + for exactly this.

## What Changes

1. **Log window line shows done.** When what was read today (including the typed position) reaches the need, the line reads "Today 4 / 2 pages ✓ on track for 16 Dec" in the `--ok` colour, the check hidden from screen readers like the Today row. Below the need it stays "Today X / Y pages to stay on track for D". Audiobooks the same in minutes.
2. **Finish by in the add form.** An optional "Finish by" date field (native `type=date`, `min` today) in the add form. It is saved as `book.target` after `validateTarget` (js/logic.js:441). Empty means no target. The edit form is unchanged: it has no such field and keeps the book's target (the book page stays where it is edited).
3. **Finish sheet opens without a ring.** Focus goes to the sheet itself, not the close button. Tabbing still reaches every control and shows the ring.

4. **Steppers on the position.** − and + buttons around the Page field (paper, ebook) and around the position fields of an audiobook (h + min), reusing the Settings `.stepper` look. One tap moves one page, or one minute (59 min + 1 rolls to the next hour, 0 min − 1 rolls back). Holding repeats like an iOS stepper. The result stays within the book (start page to total pages, or 0 to the length). The +10/+25 chips stay as the big jumps. The live "+N pages · adds X% of the goal" line and the today line follow the steppers as they follow typing.

No data change: version 2, `target` already exists and is already validated by `validateBlob` (js/logic.js:596).

- The log window no longer focuses the position field when it opens: on iPhone that raises the keyboard over half the sheet. Focus goes to the sheet; the steppers and shortcuts work without the keyboard, and tapping the field still types.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `reading-log`: log window deadline line has a done state; the position has − and + steppers.
- `book-goals`: Finish by can be set when adding a book.
- `book-library`: the finish sheet does not show a focus ring on open.

## Impact

- Code: `js/sheet.js` (todayLine, steppers with press-and-hold), `js/add.js` (field, `saveBook`), `js/recap.js` (open focus), `style.css` (`.todayline.done`, sheet focus, stepper in the log window), `index.html` (`tabindex` on `#recap`, if done there).
- `js/logic.js`: no change planned (`paceNeeded` already returns `read`, `need`, `done`). The sheet previews the typed position, so it compares `read >= need` itself; a tiny pure helper may be extracted only if the same comparison is needed twice.
- No new JS module: `sw.js` FILES and the deploy `cp` line need no edit. New check module `test/checks/370-polish.js`.
- Out of scope: Finish by in the edit form, a target for audiobooks beyond the existing minutes handling, changing the Today row, focus handling of the other sheets, re-focus after the finish sheet re-renders on a rating tap, steppers on the Minutes field, a configurable step size.
