## Context

See proposal.md for why. The current shape:
- **The runner.** `test/run.mjs` serves the repo and opens `test/smoke.html` in one WebKit page, three times: all modules, `?themes` in dark, and `?motion` with motion allowed. Then it runs axe (`a11y.mjs`) and, with `--update`, the service-worker update check.
- **The page.** `smoke.html` clears localStorage once, then imports every numbered module from `checks/index.json` in order. The modules all drive one shared iframe (`#f`) and push PASS/FAIL lines into `#out`. The page ends with DONE.
- **Hand-offs between modules.** Most modules seed their own data with `seed()` or `localStorage.setItem` plus `open()`. `010-log` stores its books in `S`; `020-finish` reads `S` and relies on 010's entries; `030-importexport` relies on 020 leaving Settings open.
- **Leftovers.** The other app keys (`-sync`, `-timer`, `-exported`, `-unreadable-*`) and the IndexedDB cover store persist between modules. Some modules clean up after themselves (`100-covers`, `410-wipe`, `270-quality`); others don't.

## Goals / Non-Goals

**Goals:**
- A module gives the same result alone as in the full run.
- One module can be run in seconds.
- A stuck module is named, and is never a bare exit 1.
- The full run takes well under a minute for the main pass, with no hard cap close to normal run time.

**Non-Goals:**
- Rewriting checks that assert on DOM text, or adding role/data-act lookup helpers. That is worth doing, but separately: it touches most modules and would bury this change's diff.
- Making the update check's root cause go away. update-prompt-race may already have done that; this change only makes a failure report as a FAIL line.
- Any app code change.

## Decisions

### 1. The runner resets storage before every module

`smoke.html` does three things before importing each module:
1. points the iframe at `about:blank`;
2. clears localStorage. The smoke page shares the iframe's origin and stores nothing itself, so a plain `localStorage.clear()` is enough;
3. empties the cover store with the existing `idbClear()`.

*Alternative considered:* a `fresh()` helper that each module calls. Rejected: it depends on every future module remembering to call it, which is how the current coupling crept in.

*Consequence:* modules that relied on leftovers fail and must seed what they need. Running every module alone (task 2.4) finds them.

### 2. `010`, `020` and `030` seed their own state; `S` goes

`020` starts from a seeded blob equal to what `010` ends with: Wind (start page 400 of 662) with entries three and two days ago, and Klara with none. Fixed ids are used, so `S` is no longer needed. `030` seeds a small blob and opens `#/settings` itself. `S` is removed from `helpers.js`, and `010` no longer exports state.

### 3. `--only` selects modules by name

**Selection:**
- `run.mjs --only a,b` opens `smoke.html?only=a,b`.
- Names are the file names without the number prefix and `.js` (the existing `nameOf`).
- An unknown name is a FAIL line ("no check module named x"), so a typo can't pass by running nothing.
- `motion` and `theme` are allowed names too.

**What else runs:**
- With `--only`, the themes, motion, a11y and update phases don't run.
- `--update` still adds the update check.
- The "every module ran and made checks" check applies to the selected modules.

### 4. Per-module limit, and the running module is always visible

**The marker.** Before each module, `smoke.html` sets `#out`'s `data-running` attribute to the module name. It is an attribute, so it never counts as a PASS or FAIL line.

**Per-module limit.** Each module runs against a timer: `Promise.race` with its default export. The limit is about three times the slowest module measured at apply time, recorded as a constant with a `ponytail:` comment.
- On timeout, the page adds "FAIL check module x timed out after N s".
- It then stops and writes DONE. A timed-out module may still be driving the shared iframe, so the modules after it are not run and are reported by the "every module ran" check.

**Run-wide wait.** `run.mjs` keeps a run-wide wait per page as a safety net, set well above the sum of the per-module limits in its shard. If it fires, the runner adds "FAIL smoke did not finish (running: x)" from `data-running` instead of swallowing the timeout.

*Alternative considered:* raising the 120 s cap only. Rejected: it moves the cliff without naming the stalled module.

### 5. Shards: separate browser contexts in parallel

**Splitting.** `run.mjs` reads the module list (the same `readdir` that serves `index.json`). It deals the numbered modules round-robin into N lists and opens one context and page per list, all at once, each with `smoke.html?only=<list>`. Playwright contexts have separate localStorage and IndexedDB, so shards can't see each other. Round-robin spreads the heavy modules without needing timing data.

**Shard count.** The default is 3, chosen by measuring 2, 3 and 4 locally and on CI at apply time. `--shards 1` gives the old single-page run.

**After the shards.** Themes, motion, a11y and update run after the shards, as today.

*Alternative considered:* one process per shard. Rejected: there is one server and one browser already, and contexts are enough.

### 6. The update check reports, never throws

`update()` changes in two places:
- If the prompt doesn't appear within its wait, it adds FAIL lines for the prompt and for the reload, and skips the reload steps.
- The Reload click and navigation sit in a try/catch. A navigation timeout becomes "FAIL update: reload starts the new version" with the error text.

`finally` still stops the update server, so every other result still prints.

### 7. Handler-key check, inside the app's own realm

**What it does.** A new module, `530-handlers.js`:
1. opens the app;
2. reads `js/app.js` as text and takes the screen modules from its `import * as X from './x.js'` lines and its `merge` list;
3. imports each one through the iframe (`W().eval("import('./js/x.js')")`). That resolves against the app page, so it gets the same module instances the app uses;
4. fails on any key that appears in two modules' `actions`, `submits`, `changes` or `inputs`. It also checks the keys `app.js` adds itself (`book-back`, `goals-back`, `log-back`, `reload`, `undo`).

Because it reads the list from `app.js`, it keeps working through the file renames in step 5.

*Alternative considered:* a duplicate check inside `app.js`'s `merge`. Rejected: it would be app code that can only break startup, for a mistake that a check catches before deploy.

## Risks / Trade-offs

- **[Clearing hides a bug that only shows with leftover state]** → Any such case is a real scenario, so the module that covers it seeds that state on purpose (for example, a stale sync key in `100-covers` and `270-quality` already does).
- **[Parallel contexts compete for CPU and make timing-based waits (`tick(40)`) flakier]** → Measure 3 full runs locally and 3 on CI before settling the default. `--shards 1` is always available. If CI flakes, lower the default for CI only (`--shards 2` in checks.yml).
- **[Check names change while moving code, so a lost check goes unnoticed]** → Before and after, sort the PASS names of a full run and diff them. The only expected differences are the new `530-handlers` checks and the new "no module named" or timeout lines, which shouldn't appear in a green run.
- **[The `eval` in `530-handlers` depends on WebKit allowing dynamic import from an eval'd string in the iframe]** → Confirmed working in a Playwright WebKit probe during the analysis (page realm). The iframe realm is checked at apply time; the fallback is injecting a `<script type="module">` into the iframe.

## Migration Plan

No data or app change. CI keeps the same command. Rollback is a revert.

## Open Questions

- The per-module limit and the default shard count are set from measurements at apply time. Neither changes the approach or the tasks.
  - **Answered at apply.** Slowest module alone: `sync`, about 22 s (24 s for its whole `--only` run), so `LIMIT` is 60 s. Full `node test/run.mjs --update` wall times on the dev machine (baseline on main before this change: 142 s, one page): 2 shards 86, 87, 88 s; 3 shards 72, 72, 72 s; 4 shards 63, 63, 63 s, all green. Default: 4. The sorted PASS lines of a sharded run equal the baseline plus the three new handlers checks. CI runs on `ubuntu-latest` (core count unverified, likely fewer than the dev machine), so the CI runs after the push decide whether 4 stays.
