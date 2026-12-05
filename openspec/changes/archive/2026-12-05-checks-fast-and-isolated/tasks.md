# Tasks

## 1. Baseline

- [x] 1.1 Symlink the main checkout's `test/node_modules` into this worktree (not committed), and run `node test/run.mjs --update` on the unchanged branch. Verify: exit 0. Save the sorted PASS lines and the wall time to a scratch file outside the repo as the baseline.

## 2. Run one module

- [x] 2.1 `smoke.html?only=a,b` runs just those modules, by name without the number prefix. `motion` and `theme` are accepted; an unknown name adds "FAIL no check module named x". `run.mjs --only a,b` passes the list on and skips themes, motion and a11y (`--update` still adds the update check). Verify: `node test/run.mjs --only calendar` exits 0 in seconds; `--only nosuch` exits 1 with that FAIL line.
- [x] 2.2 Before each module, set `#out`'s `data-running` attribute to its name. Verify: reading the attribute mid-run gives the current module.

## 3. Every module starts clean

- [x] 3.1 In `test/smoke.html`, before each module: iframe to `about:blank`, `localStorage.clear()`, `idbClear()` (design decision 1). Verify: a full run still ends with DONE.
- [x] 3.2 `020-finish` seeds the state `010-log` used to hand over (Wind, start page 400 of 662, entries three and two days ago; Klara, no entries; fixed ids). `030-importexport` seeds a small blob and opens `#/settings` itself. `040-pause` (found during apply: it read `S.klara` and relied on 020 having finished Wind) seeds one finished and one reading book. Remove `S` from `helpers.js` and `010`. Verify: `rg '\bS\b' test/checks` finds no shared-state use, and 010, 020 and 030 pass.
- [x] 3.3 Run every numbered module alone (a shell loop over `test/checks/[0-9]*.js`, each opening `smoke.html?only=<name>`), and give any module that fails alone its own seed. Verify: every module passes alone. Record the slowest module's time for 3.3. (Done: only `200-keyboard` failed alone and now waits for the first viewport events; slowest alone is `sync`, about 22 s of a 24 s run.)
- [x] 3.4 Comment in `smoke.html` and `helpers.js`: every module starts with empty storage and must seed what it needs. Verify: the comment sits next to the reset code.

## 4. Name a stall

- [x] 4.1 Per-module limit with `Promise.race`, at about three times the slowest module from 3.3 (60 s), as a constant with a `ponytail:` comment. On timeout, add "FAIL check module x timed out after N s", stop, and write DONE. Verify with a temporary module that never resolves: one FAIL line names it, the run ends, the exit code is 1. Delete the temporary module afterwards.
- [x] 4.2 The run-wide wait in `run.mjs` stops swallowing its timeout: on timeout it adds "FAIL smoke did not finish (running: x)" from `data-running`. It is set well above the per-module limits it covers. Verify by temporarily shortening the wait: the FAIL line names the running module. Restore the wait afterwards.

## 5. Shards

- [x] 5.1 `run.mjs` deals the numbered modules round-robin into N lists and runs them at the same time, one browser context and page per list (`smoke.html?only=<list>`). `--shards N` sets N, and `--shards 1` gives one page. Themes, motion, a11y and update follow as before. Verify: the sorted PASS lines equal the baseline from 1.1, plus the checks added in this change.
- [x] 5.2 Time full runs with 2, 3 and 4 shards (each 3 times) and pick the default: the fastest with no failure. Verify: record the times in the design's Open Questions answer (design.md), and 3 full runs at the default are green.

## 6. The update check reports instead of throwing

- [x] 6.1 In `update()`: when the prompt doesn't show, add FAIL lines and skip the reload steps; wrap the Reload click and navigation in try/catch and turn a timeout into "FAIL update: reload starts the new version" with the error. Verify by temporarily skipping the deploy-marker append: the run prints FAIL lines, all other results, and exits 1 with no uncaught exception. Restore it afterwards.

## 7. Handler keys are unique

- [x] 7.1 Add `test/checks/530-handlers.js` (design decision 7): read `js/app.js`, import its screen modules through the iframe, and fail on a key present in two modules' maps of the same kind, or one that clashes with `app.js`'s own keys. Verify: it passes on the current code; with a temporary duplicate `'undo'` key added to one module's `actions`, it fails naming both modules. Remove the duplicate afterwards.

## 8. Docs

- [x] 8.1 CLAUDE.md Commands: `--only`, `--shards`, the per-module limit and the rule that each module starts with empty storage; the `test/` paragraph in Layout to match. Update the justfile comment on `check` to mention `--only`. Verify: every command in the text runs as written.

## 9. Integration

- [x] 9.1 `node --test js/logic.test.js`, `node --test test/files.test.js`, `node --test sync/worker.test.js` pass; `node test/run.mjs --update` passes 3 times in a row. Verify: record the wall times next to the baseline from 1.1. (Done: 63, 63, 63 s with 4 shards, then 62 s at the new default, 894 passed; baseline 142 s.)

## Workflow follow-up

- Push the branch (after the owner agrees) so CI runs the sharded checks; watch three runs, rerunning if needed, before calling the default shard count settled.
- The coordinating session orders the merge to main (a merge deploys).
- Archive the change after it merges.
