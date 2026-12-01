# Tasks

## 1. Logic

- [ ] 1.1 Add `daysReadInYear`, `weeklyTotals` and `monthDays` to `logic.js`; verify `node --test` covers a year boundary, a Monday week start and a partial month
- [ ] 1.2 Add `pace` and `estimatedFinish` (14-day window); verify tests for the "204 left, 350 in 14 days → 10 Dec" case and the no-recent-reading case
- [ ] 1.3 Add `finishStats` (days taken, pages, per day, best day, reading days, nth book of the year) and `coverColor`; verify tests for the recap-numbers scenario and that `coverColor` is stable per title

## 2. Theme and shell

- [ ] 2.1 Replace the CSS tokens with the Pulse light and dark palettes, system font with heavy tabular numerals; verify each text/background pair is at least 4.5:1 (list the ratios in the commit message)
- [ ] 2.2 Floating navigation with Today, Shelf, central Log button and Stats; update theme-color meta and manifest colours; verify in screenshots at 390px in both schemes

## 3. Home

- [ ] 3.1 Hero card: last-7-days total, status line, seven day bars with initials and pages, today highlighted, open yesterday dashed; tapping a bar opens the sheet for that day; verify the "Yesterday not logged yet" and "Tap a day" scenarios in a browser check
- [ ] 3.2 Tiles for today, streak (with "yesterday still counts" wording under grace) and days read this year; verify the "Home tiles" and "Morning grace" scenarios
- [ ] 3.3 Book list with generated cover, percent, bar, pages left and estimate; first-run screen when empty; verify the list scenarios and the "Empty app" scenario

## 4. Log sheet and undo

- [ ] 4.1 Sheet listing all reading books for one day with Yesterday / Today / Other chips (or the bar's day as title), focused row with −1 / +1 / +10 / +25 and typed page, implied pages per row; verify the "Steps", "Opened from a book" and "Opened from the Log button" scenarios
- [ ] 4.2 Save all changed rows or none with per-row messages; verify "Two books at once" and "One invalid row"
- [ ] 4.3 Toast with Undo restoring the pre-save data, including finishes; verify both undo scenarios

## 5. Finish recap

- [ ] 5.1 Three-card recap dialog (finished + "Not finished yet", numbers, rating + date + Add to shelf) opened by logging the last page and by Mark finished; remove the old finish dialog; verify the three "Finish a book" scenarios and both rating scenarios

## 6. Shelf and stats

- [ ] 6.1 Shelf: year summary (books, pages, average rating), cover grid with rating and date grouped by year, abandoned section with Resume; verify the "Summary" and "Ordering and grouping" scenarios
- [ ] 6.2 Stats: 12-week chart, month calendar, estimated finish per book, totals (week, month, year, all time), current and longest streak, backup at the bottom; verify the stats scenarios and that export/import still round-trips

## 7. Verify and ship

- [ ] 7.1 Rewrite the browser smoke checks for the new flow and run them with `node --test`; verify all pass and screenshots of every screen look right in light and dark
- [ ] 7.2 Merge to `main` and confirm GitHub Pages serves the new build
- [ ] 7.3 On the iPhone: keyboard opens with the sheet and does not cover Save; Other opens the native date picker; the app installs, works offline, and the update arrives after two opens (carried over from `core-reading-tracker` 5.5 and 7.4)

## Workflow follow-up

- Collect their feedback after a week; consider Paper's covers or Grouped's speed if the sheet feels slow.
- Archive this change once the reader is using it.
