# Tasks

## 1. Data v2

- [x] 1.1 Update `validateBlob` for version 2 only, with the new book, entry and settings fields; verify `node --test logic.test.js` cases: a valid v2 blob passes, a v1 blob is rejected, invalid v2 fields are rejected
- [x] 1.2 Load and import accept version 2 only; export writes v2; verify browser checks: old data in storage → the app starts empty and keeps it aside under `reading-tracker-unreadable-*`; an old export file → rejected with the wrong-version message

## 2. Goal logic

- [x] 2.1 Add `goalOn`, `entryProgress`, `dayProgress`, goal history update; verify tests for the four brief examples (2 pages in 10 min, 10 pages in 3 min, 5 in 5, 6 pages + 5 audio minutes = 110%), the audiobook case, and "raising the goal" keeping past days met
- [x] 2.2 Streak, longest streak, days read this year, milestones and the backup rule count goal-met days; verify updated streak and milestone tests, including "below the goal"

## 3. Entries, pace, statuses

- [x] 3.1 Add `logEntry` (merge: latest page, minutes summed) and `editEntry` (absolute); `applyLog` uses `logEntry`; verify tests for the brief's scenarios: edit a middle entry, delete the first entry, backfill between two entries, second save on the same day
- [x] 3.2 Pace and estimates skip each book's first entry; add `minutesPerUnit`; verify tests
- [x] 3.3 Add `setStatus` (statusLog) and `returnPaused`; verify tests: a 1-week pause returns after 7 days, an indefinite pause never does, several books return together

## 4. Keep the app working

- [x] 4.1 Wire home tiles, milestones and backup reminder to goal days; show "DNF" for dnf books; update `test/smoke.html` seeds and streak checks for the 10-page goal; verify `node test/run.mjs --update` passes
- [x] 4.2 Document the v2 shape and the kept field names in `CLAUDE.md`; verify the doc matches `validateBlob`
- [x] 4.3 Add `test/make-demo.mjs` and generate `docs/demo/reading-tracker-demo.json` (all three formats, every status, minutes, one goal change, streak one day short of 30, 10th book one finish away); verify it passes `validateBlob` and imports in WebKit

## 5. Ship

- [x] 5.1 Import the example data in WebKit and walk the showcase (log today → 30-day card, finish the near-done book → 10th book card, paused book returns); merge to `main` (by the coordinating session) and confirm Pages serves it
  - Done in the `data-model-v2` session (WebKit, Playwright, clock fixed to 2026-12-02): example file imported; streak tile 29; logging 25 pages on Klara gave the 30-day card; finishing the near-done book gave the 10th-book card. The paused book (due 2026-12-02) stays paused on open: `returnPaused` is not wired until the pause change. Open: merge to `main` and Pages check, by the coordinating session.
