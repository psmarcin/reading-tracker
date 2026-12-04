## Why

The Today screen (route `#/`, tab "Today", built by `js/home.js`) is where the reader checks one thing: "did I read enough today, and is any book running late?" Today it answers with a sideways card rail, a goal ring in percent and a streak number, and it gets two things wrong:

- A book with a Finish by date shows "18 pages a day", but that number is recomputed from the latest position (`paceNeeded` in `js/logic.js:426`), so it shrinks as the reader reads. After 18 pages the card says "17 pages a day", with no sign that today's share is done.
- The streak is a bare number. Nothing says how much more is needed today to keep it.

The log window also puts Finished next to Save (`js/sheet.js:109`, two equal buttons). Finishing a book is rare and Save is the daily action, so one mis-tap opens the finish recap.

## What Changes

- Today screen: streak is the hero. A line under it says what keeps the streak alive ("3 min keeps your streak", "Today's goal is done"). The sideways rail becomes a vertical list of "Reading now" rows.
- Each row shows its progress for today. A book with a Finish by date shows "Today X / Y pages · by D" (minutes for audiobooks) with a done mark once X reaches Y. A book without a date shows a "logged today" mark when it has an entry today.
- The month and year book-goal rows stay on Today (hidden when the goal is off, as now) and become links to where those goals are set.
- `paceNeeded` computes the need from the position at the start of the day, so the number does not change while the reader reads. It also returns what was read today and whether the need is met.
- Log window: Save is the full-width primary action; Finished becomes a quiet action below it.
- New pure function for the streak line, in `js/logic.js`.

Not in this change: the tab bar, Calendar, Goals, Stats removal, month-specific goals, the finish sheet (see the other three changes of the redesign). The data stays version 2 and nothing new is stored.

Order and dependencies: this change ships first and alone. It adds no tab. The month/year links point at Settings (where book goals live today); `goals-tab` retargets them to Goals. The hero card keeps linking to the Reading log (`#/log`); `calendar-tab` retargets it to Calendar. `finish-rating` later changes what Finished opens; this change only moves the button.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `reading-log`: Today rows replace the Currently Reading cards; the running-timer mark moves to the row; the log window's Finished becomes a quiet action below Save.
- `book-goals`: the daily amount is fixed for the day and reports today's progress; the month and year rows link to the goal settings.
- `streak`: a new requirement for the amount that keeps the streak today.

## Impact

- Code: `js/home.js` (rewrite of the card rail, hero, book-goal rows), `js/logic.js` (`paceNeeded`, new `streakNeed`), `js/ui.js` (`needLine`), `js/detail.js` (uses `needLine`, picks up the fixed need), `js/sheet.js` (actions row), `style.css`.
- No new app module, so `sw.js` `FILES` and the deploy `cp` line do not change.
- Tests: `js/logic.test.js`; browser modules `130-home.js`, `170-homerender.js`, `010-log.js`, `220-goals.js` updated for the new markup; new module `test/checks/330-today.js`.
- CLAUDE.md: layout line for `home.js` if its description changes.
