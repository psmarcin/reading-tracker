# Tasks

## 1. Logic

- [ ] 1.1 Add `backupDue` (30 days, 7 reading days) to `logic.js`; verify `node --test` cases for old backup, never exported in the first week and after a week
- [ ] 1.2 Add `milestones` and `crossed` (streak 7/30/100/365, every 1,000 pages, books 10/25/50 per year); verify tests for the thresholds scenario, a backfill crossing and no repeat

## 2. Backup reminder

- [ ] 2.1 Record the export date in `reading-tracker-exported` when export succeeds; show the reminder line with Export on home when due, and "Last backup …" in the stats backup section; verify browser checks for due, not due and disappearing after export

## 3. Edit a logged day

- [ ] 3.1 Tapping a log row on the book page shows an inline page input with Save and Cancel, validated against that day's bounds, saved with Undo; verify browser checks for "Correct a typo" and "Invalid change"

## 4. Milestones

- [ ] 4.1 Celebration card dialog; compare milestones around log saves and finishes and show the biggest crossed; verify browser checks for "Seventh day", "Backfill counts", "No repeat" and "Tenth book"

## 5. Ship

- [ ] 5.1 Run unit tests and browser checks, screenshot the reminder, an editing row and a milestone card in dark and light, merge to `main` and confirm GitHub Pages serves the build
