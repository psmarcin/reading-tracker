## Why

Finishing a book walks the reader through three full-screen cards (recap.js:43-59): "Finished.", a numbers page (days, pages, best day, reading days, nth book), then rating, note and date. The reader's wish is to say "done" and rate it. Two of the three taps carry nothing the reader asked for, and the numbers duplicate what the calendar and year grid will show (see the redesign order below).

## What Changes

- Finishing opens ONE short sheet: cover and title, rating (quarter stars, as today), optional note, finish date, "Done", and "Not finished yet". It replaces the three-step recap. The three entry points stay: the saved page equals total pages (sheet.js:194), Finished in the log window (sheet.js:198), Finish on the book page (detail.js:118).
- The numbers card goes away, including `finishStats` in `logic.js` (only the recap uses it) and the audiobook "Listened" variant of it.
- Everything that happens on Done stays the same: status `finished`, the rest of the book logged on the finish day (`finishRest`), rating and note stored, "Added to shelf" toast with Undo, a milestone card after the sheet closes.
- No data change: version 2, no new field. Rating and note keep their shape (`rating` 0.25..5 in quarters, `note` string).

Depends on: nothing, ships alone. Part of the four-change redesign (today-and-deadlines, calendar-tab, goals-tab, finish-rating). If today-and-deadlines has landed, the log window's Finished is already a quiet action below Save; this change only changes what it opens. Test module number 360.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `book-library`: "Finish a book" (one sheet instead of three cards), "Rate a finished book" (offered in the finish sheet), "Audiobook recap numbers" removed.
- `milestones`: "Celebrate when crossed" scenario wording (after the finish sheet closes).
- `reading-log`: "Undo after saving" scenario wording.

## Impact

- Code: `js/recap.js` (sheet replaces steps; milestone card stays), `js/logic.js` and `js/logic.test.js` (remove `finishStats` and its test), `js/ui.js` (`view.recapPending` unchanged), `style.css` (finish sheet; drop step dots and tiles), `index.html` (dialog label), `CLAUDE.md` layout line.
- Tests: finish flows in `test/checks/020-finish.js`, `070-logwindow.js`, `080-milestones.js`, `140-bookpage.js`, `230-timer.js`, `250-feedback.js` click `recap-next` and read the numbers card; they need updating. New module `test/checks/360-finishsheet.js`.
- No new JS module, so `sw.js` FILES and the deploy `cp` line need no change (verified: `recap.js` is already listed, sw.js:5).
- Out of scope: stats on the finished book (days to read, best day), streak carry-over, changing where Finished lives in the log window, the book page rating panel.
