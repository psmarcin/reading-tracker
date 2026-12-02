# Tasks

## 1. Logic

- [x] 1.1 Add `daysReadInYear`, `weeklyTotals` and `monthDays` to `logic.js`; verify `node --test` covers a year boundary, a Monday week start and a partial month
- [x] 1.2 Add `pace` and `estimatedFinish` (14-day window); verify tests for the "204 left, 350 in 14 days → 10 Dec" case and the no-recent-reading case
- [x] 1.3 Add `finishStats` (days taken, pages, per day, best day, reading days, nth book of the year) and `coverColor`; verify tests for the recap-numbers scenario and that `coverColor` is stable per title

## 2. Theme and shell

- [x] 2.1 Replace the CSS tokens with the Pulse light and dark palettes, system font with heavy tabular numerals; verify each text/background pair is at least 4.5:1 (list the ratios in the commit message)
- [x] 2.2 Floating navigation with Today, Shelf, central Log button and Stats; update theme-color meta and manifest colours; verify in screenshots at 390px in both schemes

## 3. Home

- [x] 3.1 Hero card: last-7-days total, status line, seven day bars with initials and pages, today highlighted, open yesterday dashed; tapping a bar opens the sheet for that day; verify the "Yesterday not logged yet" and "Tap a day" scenarios in a browser check
- [x] 3.2 Tiles for today, streak (with "yesterday still counts" wording under grace) and days read this year; verify the "Home tiles" and "Morning grace" scenarios
- [x] 3.3 Book list with generated cover, percent, bar, pages left and estimate; first-run screen when empty; verify the list scenarios and the "Empty app" scenario

## 4. Log sheet and undo

- [x] 4.1 Sheet listing all reading books for one day with Yesterday / Today / Other chips (or the bar's day as title), focused row with −1 / +1 / +10 / +25 and typed page, implied pages per row; verify the "Steps", "Opened from a book" and "Opened from the Log button" scenarios
- [x] 4.2 Save all changed rows or none with per-row messages; verify "Two books at once" and "One invalid row"
- [x] 4.3 Toast with Undo restoring the pre-save data, including finishes; verify both undo scenarios

## 5. Finish recap

- [x] 5.1 Three-card recap dialog (finished + "Not finished yet", numbers, rating + date + Add to shelf) opened by logging the last page and by Mark finished; remove the old finish dialog; verify the three "Finish a book" scenarios and both rating scenarios

## 6. Shelf and stats

- [x] 6.1 Shelf: year summary (books, pages, average rating), cover grid with rating and date grouped by year, abandoned section with Resume; verify the "Summary" and "Ordering and grouping" scenarios
- [x] 6.2 Stats: 12-week chart, month calendar, estimated finish per book, totals (week, month, year, all time), current and longest streak, backup at the bottom; verify the stats scenarios and that export/import still round-trips

## 7. Verify and ship

- [x] 7.1 Rewrite the browser smoke checks for the new flow and run them in headless Chromium (scratch harness, never shipped: it clears storage on the app origin); verify all pass, `node --test` passes, and screenshots of every screen look right in light and dark
- [x] 7.2 Merge to `main` and confirm GitHub Pages serves the new build
- [ ] 7.3 On the iPhone: tapping the page field opens the keyboard and Save stays reachable; Other opens the native date picker; the finish recap fills the screen; the app installs, works offline, and the update arrives after two opens (carried over from `core-reading-tracker` 5.5 and 7.4)

## 8. Fixes after first use on their iPhone

- [x] 8.1 Long titles widened the log sheet and book list past the screen: grid tracks `minmax(0, 1fr)`, titles wrap to two lines; verify sheet 390/390 and list 358/358 with their two titles
- [x] 8.2 Double-tap zoom on steppers: `touch-action: manipulation` on the page and every tap target; verify on their iPhone (cannot be reproduced in a desktop browser)
- [x] 8.3 Update prompt: service worker compares refreshed files, refreshes all and messages the page; bar sits above the content; verify the update test in WebKit (no prompt without deploy, prompt after, new version after Reload)
- [x] 8.4 Estimates only with at least 3 reading days in 14 and at most 60 days away; verify the `node --test` cases

- [x] 8.5 Month calendar on Stats switches months with previous / next (first entry month to current month), showing reading days and pages; verify the `node --test` month cases and the browser checks for both limits

- [x] 8.6 Shelf shows books in progress as a "Reading now" cover row (percent read, opens the book page), not counted in the summary; verify the browser check for the section and its link

## Workflow follow-up

- Collect their feedback after a week; consider Paper's covers or Grouped's speed if the sheet feels slow.
- Archive this change once the reader is using it.
