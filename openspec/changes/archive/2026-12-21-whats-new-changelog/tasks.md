## 1. Changelog and logic

- [x] 1.1 `js/changes.js` with the seed entry (version = merge date; items: What's new note, pausing the reading timer, partial stars, audiobook end prompt and log times); in sw.js FILES (`node --test test/files.test.js` passes)
- [x] 1.2 `L.unseenChanges` in logic.js; `js/logic.test.js` covers the four cases, the cap of 5 and the changes.js shape (version format, unique, newest first, non-empty items)

## 2. Sheet

- [x] 2.1 `#news` dialog in `index.html`; `js/news.js` content and actions; in sw.js FILES
- [x] 2.2 `app.js`: after the first render, compute, store `reading-tracker-seen`, show when no other dialog is open
- [x] 2.3 `settings.js`: Version row with What's new

## 3. Releases

- [x] 3.1 `test/release-notes.mjs` (`--version`, notes); `node test/release-notes.mjs` prints "First tagged release" here
- [x] 3.2 `checks.yml` deploy job: `contents: write`, `fetch-depth: 0`, release step (`node --test test/files.test.js` still finds the cp line)
- [x] 3.3 `justfile`: `release` prints the plan, `release apply` creates the self-hosted release; dry run output checked

## 4. Docs and checks

- [x] 4.1 `CLAUDE.md`: changes.js rule in Workflow, `reading-tracker-seen` side key, `just release` in Commands, `news.js` and `changes.js` in Layout
- [x] 4.2 `test/checks/650-whats-new.js`: update shows the sheet once, several versions in order, fresh install silent, Settings reopens it
- [x] 4.3 `node --test js/logic.test.js`, `node --test test/files.test.js` and `node test/run.mjs --update` pass; screenshots at 390 px in light and dark look right

## Workflow follow-up

- After merge and deploy: check the GitHub release exists, then `just release apply` for the self-hosted git host.
- Archive the change from the main checkout.
