# Reading Tracker

Offline reading tracker PWA for one reader on an iPhone, installed to the home screen. Live at
https://psmarcin.github.io/reading-tracker/ (GitHub Pages serves `main`; a push to `main` is a deploy).

## Constraints

- Plain HTML, CSS and ES modules. No runtime dependencies, no build step, no backend.
- All data is one JSON blob in `localStorage` (`reading-tracker`). Never change its shape without a
  migration and an import path for old exports: their history lives only on their phone and in their exports.
- Everything derived (pages per day, streaks, totals, estimates, milestones) is computed from entries by
  pure functions in `logic.js`. Nothing derived is stored.
- Prefer native platform features. Mark deliberate shortcuts with a `ponytail:` comment.
- Text contrast at least 4.5:1 in both light and dark (Pulse palette, tokens at the top of `style.css`).

## Layout

- `logic.js` pure functions, no DOM or clock (`today` is passed in); `logic.test.js` covers them.
- `app.js` router and event wiring; one module per screen or concern (`home.js`, `shelf.js`, `stats.js`,
  `detail.js`, `add.js`, `sheet.js` log sheet, `recap.js` finish recap and milestones, `ui.js` shared helpers
  and toast, `store.js` the data blob); `index.html` shell and dialogs; `style.css`; `sw.js` offline cache
  and update prompt (its `FILES` list must name every app file).
- `test/` browser checks (`smoke.html`, refuses to run off localhost because it clears storage) and the
  Playwright runner. `openspec/` specs and changes. `docs/` design notes.

## Commands

- `node --test logic.test.js` unit tests for `logic.js` (plain `node --test` would also start the browser checks in `test/`).
- `node test/run.mjs [--update]` browser checks in WebKit. One-time setup: `brew install miniserve`,
  `cd test && npm install && npx playwright install webkit`. `--update` also checks the update prompt.
- `miniserve --index index.html -p 8000 .` to try it locally.

## Workflow

- Every change goes through OpenSpec: a change under `openspec/changes/`, reviewed before `apply`.
- One change per session, on branch `feature/<change>`, ideally in its own worktree. Do not merge to
  `main` yourself unless asked: the coordinating session orders merges, because a merge deploys.
- Before handing back: `node --test logic.test.js` and `node test/run.mjs --update` pass, new behaviour has a check
  in `test/smoke.html`, and screenshots at 390px in light and dark look right.

## iPhone gotchas found so far

- The keyboard overlays the page; keep Save inside the scrolling sheet (`visualViewport` lift in `app.js`).
- Grid items default to `min-width: auto`: use `minmax(0, 1fr)` tracks or long titles widen the screen.
- Double-tap zoom: `touch-action: manipulation` on the page and on every tap target.
- In the service worker, create the fetch promises synchronously; WebKit rejects late `waitUntil`.
- Updates arrive in the background; the app shows "New version ready" with Reload.
- Headless Chromium's `--virtual-time-budget` mode gives false failures with dialogs and service
  workers; trust the Playwright run.
- In JS, `String.replace` treats `$$` in the replacement as `$`; pass a function when inserting code.
