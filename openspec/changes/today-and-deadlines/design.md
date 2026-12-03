## Context

Read from the code (file:line at the time of writing):

- `js/home.js:51-59` renders, in order: the Currently Reading rail (`readingRow`, `.rail` of `button.card`, `style.css:77-85`), the goal card (`goalCard`: percent ring, counted pages, streak number, 7 day dots; the top part is a link to `#/log`), the book-goal rows (`bookGoals`, plain text and a meter), Add book, the backup reminder.
- `L.paceNeeded` (`js/logic.js:426-433`) uses `currentPage` (the latest entry) as the position and `diffDays(today, target) + 1` as days. Reading today lowers `left` and the need falls, while the day count stays. `js/detail.js:22` and `js/ui.js:27` (`needLine`) show its result on the book page and the card.
- `L.currentStreak` (`logic.js:198`) takes `dayProgress(data)` and returns `{count, nudge}`; `dayProgress[today]` is the share of today's goal (1 = met, `isMet`). `goalOn` gives the goal in force.
- The log window (`js/sheet.js:109`) ends with `.actions`: a 2-column grid with Finished and Save (`style.css:213-214`), sticky at the bottom of the sheet (`style.css:426`) so Save stays above the iPhone keyboard. `keepFocusedVisible` (`sheet.js:226`) measures that row's height.
- The tab bar already says "Today" for `#/` (`index.html:31`); the specs still call the screen "Home". This change uses "Today" in new text and leaves the spec requirement names alone.

## Goals / Non-Goals

**Goals**
- The reader sees at a glance what keeps today's streak and which deadline book still owes pages today.
- The daily need of a deadline book is stable through the day.
- Finishing a book cannot be hit by mistake next to Save.

**Non-Goals**
- No tab changes, no Calendar or Goals work, no per-month goals, no new stored data, no change to how streaks, goals or entries are counted.

## Decisions

1. **`paceNeeded` measures from the start of the day.** The start position is the last entry dated before today (`pageBounds(data, book, today).min`, which falls back to `startPage`). It returns `{ need, read, done, days, left }`:
   - `left` = total minus start position; `need` = `ceil(left / days)`; `days` as now (target day and today both count).
   - `read` = current position minus start position, never below 0; `done` = `read >= need`.
   - `null` when not reading, no target, or `left` (at the start of the day) is 0; `{ passed: true }` when the target is before today and the book is not at its end.
   - `perDay` is renamed `need`; callers and the existing unit tests move with it. Audiobooks use minutes of position, as today.
   - Alternative rejected: keep the live number and add a separate "today" counter. Two numbers for one idea, and the live one is the confusing one.
   - Side effect to accept: when the reader reads more than needed, tomorrow's need is lower, because the start of tomorrow is further on. That is correct.

2. **Streak line is a pure function, `streakNeed(goal, streak, goalToday, units)`** (`goal` = `dayProgress`, `streak` = `currentStreak`, `goalToday` = `goalOn`). It returns `{ state, pages, minutes }` where `state` is:
   - `met`: `dayProgress[today]` is met. Text "Today's goal is done".
   - `keep`: streak above 0, the run's last counting day is yesterday. Text "N keeps your streak".
   - `nudge`: the run ends the day before yesterday (existing grace). The hero keeps "yesterday counts" and the line says "N makes today count", because reading only today starts a new run of 1 (streak spec, "Skipping yesterday").
   - `start`: streak 0. Text "N starts a streak".
   Remaining share is `1 - progress`; `minutes = ceil(share * goal.minutes)`, `pages = ceil(share * goal.pages)`. Both are valid because the day counts the larger of the two measures (`entryProgress`, `logic.js:176`). The unit shown follows the formats being read: minutes only when every reading book is an audiobook, pages only when none is, both ("4 pages or 3 min") when mixed.

3. **Reading now is a vertical list of rows, not a rail.** One row per reading book, same order (most recently logged first), tap opens that book's log window (`data-act="log-book"`). A row has cover, title, a progress bar with percent, the position ("p. 214 of 352", or hours and minutes for audio) and one status line:
   - deadline book: "Today X / Y pages · by 16 Dec" (X = `read`, Y = `need`), with a check and green-or-ink text when `done`; "Target passed" when passed;
   - other books: "logged today" with a check when the book has an entry today, nothing otherwise.
   The "N left · about D days" estimate stays as a muted line under the bar for books that have one (`estimatedFinish` unchanged). The "Timer running" mark stays on the row. Rail CSS (`.rail`, `button.card` sizing) is removed or reduced to what rows use; tap and pressed-state rules (`touch-action`, `:active`) are kept.

4. **Hero keeps its parts, changes emphasis.** Streak number large with "days" and "Reading streak · best N" (`longestStreak`, already in logic); the ring keeps showing percent (no unit decision needed); the streak line from decision 2 sits in a panel under them; the 7 day dots stay. The hero top stays a link to `#/log` until `calendar-tab`.

5. **Month and year rows become links.** They stay hidden when the goal is off (book-goals spec). Each row is an `<a>` to `#/settings` now, a full-width tap target with the meter kept. When the yearly goal is reached the row reads "Goal reached". `goals-tab` retargets the links to `#/goals`. This is the only forward dependency in this change.

6. **Log window actions.** `.actions` becomes a single column: Save (full width, primary) then Finished as a quiet text button, labelled "Finished this book", both inside the sticky block so Save and Finished stay above the keyboard. `data-act="log-finish"` is unchanged so existing finish checks keep working; `keepFocusedVisible` already reads the block's height. The same window shows the book's today line under the Minutes field for deadline books ("Today 0 / 10 pages to stay on track for 16 Dec"), computed with `paceNeeded` and refreshed in `updateCalc` as the reader types (read = typed position minus start position, so it previews what saving adds).

## Risks / Trade-offs

- The sticky actions block grows by one row; on a small iPhone with the keyboard up, less of the form shows. Mitigation: the quiet button is compact; verify with the sheet at 390px and a 40 percent shorter viewport in the browser check.
- Existing checks assert the rail (`130-home.js`, `220-goals.js` `.rail .card`), side-by-side Finished and Save (`010-log.js:21`) and `perDay` (`logic.test.js:638-647`). They must be rewritten, not deleted: each keeps its intent (order, estimate, need text, finish path).
- A backfilled entry dated before today changes the start-of-day position and so today's need. This is correct (the book really is further along) and is covered by a unit test.
- Contrast: green "done" text and the accent line must stay at 4.5:1 in light and dark (use existing tokens; the a11y run in `test/run.mjs` fails otherwise). Row tap targets with an `aria-label` must contain their visible text (axe `label-content-name-mismatch`).

## Migration

None. No stored data, key or version changes.

## Open Questions

None blocking. Decisions to confirm are 2 (unit shown), 3 (rail becomes rows, estimate kept), 5 (links to Settings for now) and 6 (Finished stays in the sticky block, and the today line in the window).
