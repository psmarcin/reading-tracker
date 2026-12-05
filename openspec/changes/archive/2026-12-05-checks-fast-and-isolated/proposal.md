## Why

The browser checks are the safety net for every change, but they are slow to run and hard to trust:
- **One run takes about two minutes, and only the whole suite can run.** Check modules depend on each other: `010-log` hands its books to `020-finish` through the shared `S` object, and `030-importexport` needs the Settings screen that `020` leaves open. An agent changing one screen must run all of them.
- **The main pass is close to a hard limit.** It uses about 114 s of a 120 s cap (`test/run.mjs:46`, measured with 48 modules on main at e779314; it was 99 s with 41 modules two days earlier). The next feature or two will cross it on an idle machine. When it runs out, the timeout is ignored, the run prints "N passed, 0 failed" and exits 1 without naming the module that stalled.
- **The update check throws instead of reporting.** It caused six of the last eight failed CI runs: a navigation timeout after the Reload click (`test/run.mjs:71`) is thrown uncaught, not reported as a FAIL line.
- **Nothing guards the handler maps.** `app.js` merges the screens' handler maps with `Object.assign`, so a second module using an existing `data-act` key would silently replace the first. No check catches that.

This is step 1 of the refactor plan: the later steps (renames, splitting `logic.js`) lean on these checks.

## What Changes

- **Each module starts clean.** Before every check module, the runner clears localStorage and the cover store. A module seeds what it needs, so it passes the same way alone or in the full run. `010`, `020`, `030` and `040` stop sharing state, and the shared `S` object in `helpers.js` goes.
- **One module, or a few, can run alone.** `node test/run.mjs --only <name>[,<name>…]` runs just those modules, by the name without the number prefix, and skips the themes, motion, a11y and update phases unless asked for.
- **A stall names its module.** Each module gets its own time limit. A module that runs past it is reported as a FAIL line naming it, and the run stops there with DONE. The run-wide wait stays as a safety net, and a timeout there is also reported as FAIL, with the module that was running.
- **The full run is faster.** It splits the numbered modules across a few browser contexts that run at the same time. Each context has its own storage, so the modules can't see each other. `--shards 1` keeps the old one-page run for debugging.
- **The update check reports instead of throwing.** It waits for the prompt before it clicks Reload. A missing prompt or a navigation timeout becomes a FAIL line, and the rest of the run's results still print.
- **New check: handler keys are unique.** It fails when two screen modules export the same `data-act` key in the same map (`actions`, `submits`, `changes` or `inputs`).
- **Docs.** CLAUDE.md's Commands and test notes describe `--only`, `--shards`, the per-module limit and the rule that every module seeds its own data.

No app code changes. Nothing the reader sees or stores changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This changes test tooling only, so `.openspec.yaml` sets `skip_specs: true`. (deploy-retry put a tooling requirement into `offline-app`; this change does not repeat that, because offline-app is already a catch-all.)

## Impact

- **Changed:** `test/run.mjs`, `test/smoke.html`, `test/checks/helpers.js`, `test/checks/010-log.js`, `test/checks/020-finish.js`, `test/checks/030-importexport.js`, `test/checks/040-pause.js` (read `S.klara` and needed `020`'s finished book) and `test/checks/200-keyboard.js` (failed alone: a fresh page's first viewport events reset its values).
- **New check module:** `test/checks/530-handlers.js`.
- **Docs:** `CLAUDE.md` (Commands, Layout notes on `test/`) and `justfile` (`just check` unchanged; the `--only` form is documented).
- **CI:** `.github/workflows/checks.yml` keeps `node test/run.mjs --update`, now sharded.
- **Unchanged:** the app files, `sw.js` FILES and the deploy step.
