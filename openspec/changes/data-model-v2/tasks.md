# Tasks

## 1. Data v2 and upgrade

- [ ] 1.1 Add `migrate` (v1 → v2 defaults, abandoned → dnf, statusLog seeded) and update `validateBlob` for v2; verify `node --test` cases: v1 blob upgrades with nothing lost, migrate is idempotent on v2, invalid v2 fields are rejected
- [ ] 1.2 Load migrates before use and saves the upgraded blob; import migrates v1 files; export writes v2; verify browser checks "first open after the update" (seed a v1 blob) and "old export" import

## 2. Goal logic

- [ ] 2.1 Add `goalOn`, `entryProgress`, `dayProgress`, goal history update; verify tests for the four brief examples (2 pages in 10 min, 10 pages in 3 min, 5 in 5, 6 pages + 5 audio minutes = 110%), the audiobook case, and "raising the goal" keeping past days met
- [ ] 2.2 Streak, longest streak, days read this year, milestones and the backup rule count goal-met days; verify updated streak and milestone tests, including "below the goal"

## 3. Entries, pace, statuses

- [ ] 3.1 Add `logEntry` (merge: latest page, minutes summed) and `editEntry` (absolute); `applyLog` uses `logEntry`; verify tests for their scenarios: edit a middle entry, delete the first entry, backfill between two entries, second save on the same day
- [ ] 3.2 Pace and estimates skip each book's first entry; add `minutesPerUnit`; verify tests
- [ ] 3.3 Add `setStatus` (statusLog) and `returnPaused`; verify tests: a 1-week pause returns after 7 days, an indefinite pause never does, several books return together

## 4. Keep the app working

- [ ] 4.1 Wire home tiles, milestones and backup reminder to goal days; show "DNF" for dnf books; update `test/smoke.html` seeds and streak checks for the 10-page goal; verify `node test/run.mjs --update` passes
- [ ] 4.2 Document the v2 shape and the kept field names in `CLAUDE.md`; verify the doc matches `migrate`

## 5. Ship

- [ ] 5.1 Import their demo file and a v1 export in WebKit and compare books, entries and positions before and after; merge to `main` (by the coordinating session) and confirm Pages serves it
