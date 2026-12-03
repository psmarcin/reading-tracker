## 1. Logic (js/logic.js)

- [ ] 1.1 Rewrite `paceNeeded` to measure from the start of the day: return `{ need, read, done, days, left }`, `{ passed: true }` or null as in design decision 1; rename `perDay` to `need`.
- [ ] 1.2 Add `streakNeed` (pure, no clock) returning `{ state: 'met'|'keep'|'nudge'|'start', pages, minutes }` as in design decision 2.
- [ ] 1.3 `js/logic.test.js`: move the `paceNeeded` tests (lines 638-647) to `need`; add stable-through-the-day, next-day, backfilled-yesterday, audiobook, target-today, passed-with-book-at-end and finished cases; add `streakNeed` cases for met, keep, nudge, start, over 100 percent and rounding up.

## 2. Today screen (js/home.js, js/ui.js, style.css)

- [ ] 2.1 Hero: large streak number, "Reading streak · best N" from `longestStreak`, ring kept in percent, streak line from `streakNeed` with the unit rule, 7 day dots kept, top still links to `#/log`.
- [ ] 2.2 Replace the rail with vertical "Reading now" rows (cover, title, bar and percent, position, status line, estimate, timer mark); rows keep `data-act="log-book"`; remove unused `.rail` and card sizing CSS, keep pressed-state and `touch-action` rules.
- [ ] 2.3 Status line: deadline books "Today X / Y pages|min · by D" with check when done, "Target passed"; other books "logged today" with check. Update `needLine` in `js/ui.js` and `js/detail.js:22` for the `need` field.
- [ ] 2.4 Month and year book-goal rows as links to `#/settings`; "Goal reached" on a reached year goal; hidden when off. Add a note in the code that `goals-tab` retargets them.
- [ ] 2.5 Empty state (no reading books) keeps "Start with one book" and the hero.
- [ ] 2.6 Check contrast of the new texts and states at 4.5:1 in light and dark; axe `label-content-name-mismatch` on rows and link rows.

## 3. Log window (js/sheet.js, style.css)

- [ ] 3.1 Single-column sticky `.actions`: full-width Save, then quiet "Finished this book" (`data-act="log-finish"` unchanged).
- [ ] 3.2 Deadline books: show "Today X / Y pages to stay on track for D" under Minutes, refreshed in `updateCalc` from `paceNeeded` and the typed position.
- [ ] 3.3 Confirm `keepFocusedVisible` still keeps the focused field above the taller actions block.

## 4. Browser checks

- [ ] 4.1 New module `test/checks/330-today.js`: hero streak line in each state; stable need through a logged day; row status lines (deadline, done, passed, logged today, none); month/year rows link and hide when off; log window order, Finished below Save, today line in the window; layout fits at 390px with no horizontal overflow.
- [ ] 4.2 Update `130-home.js` and `170-homerender.js` (rail and card selectors become rows), `220-goals.js` (`.rail .card` need checks, home order), `010-log.js:19-21` (Finished no longer beside Save).
- [ ] 4.3 `020-finish.js` and `230-timer.js` still pass unchanged (the finish path is the same).

## 5. Docs and wrap-up

- [ ] 5.1 CLAUDE.md layout line: `home.js` description if it no longer matches; no new module, so `sw.js` `FILES` and the deploy `cp` line stay as they are (`node --test test/files.test.js` confirms).
- [ ] 5.2 Screenshots at 390px, light and dark: Today with a deadline book at 0 and at done, streak states, log window with the keyboard up.
- [ ] 5.3 Run `node --test js/logic.test.js`, `node --test test/files.test.js` and `node test/run.mjs --update`; all pass.
