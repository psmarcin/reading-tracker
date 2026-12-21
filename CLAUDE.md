# Reading Tracker

Offline reading tracker PWA for one reader on an iPhone, installed to the home screen. Live at
https://psmarcin.github.io/reading-tracker/ (a push to `main` is a deploy: GitHub Actions runs the checks, then publishes only the app files to Pages; a push that fails the checks does not deploy).

## Constraints

- Plain HTML, CSS and ES modules. No runtime dependencies, no build step, no backend.
- All data is one JSON blob in `localStorage` (`reading-tracker`), version 2 (shape below). Data in another
  version is never converted and never deleted: `store.js` copies it to `reading-tracker-unreadable-<time>`, says so
  once and starts empty, and import rejects old exports. A future shape change needs the same care for the reader's history.
- Everything derived (pages per day, goal progress, streaks, totals, estimates, milestones) is computed from entries by
  pure functions in `logic.js`. Nothing derived is stored.
- The repo and the site are public: never name the self-hosted git host (its domain, its issue links, its tea login) in anything public — tracked files, commit messages, PR titles and bodies, release notes, the deployed app. Call it "the self-hosted git host"; machine-specific names stay in the gitignored `.env` and `CLAUDE.local.md`.
- Prefer native platform features. Mark deliberate shortcuts with a `ponytail:` comment.
- Text contrast at least 4.5:1 in both light and dark (Pulse palette, tokens at the top of `style.css`).
- Colours: every literal colour is declared once, in the palette block at the top of `style.css`; rules use role tokens, each `light-dark(<light>, <dark>)` (so `data-theme` only sets `color-scheme`; needs Safari 17.5+). JS reads palette entries by name, never a literal. `test/files.test.js` fails on a colour literal anywhere else.

## Layout

- App modules live in `js/` (`sw.js` stays at the root: its location sets what it controls).
- `logic.js` pure functions, no DOM or clock (`today` is passed in); `logic.test.js` covers them.
- `app.js` router, shared event delegation (click, submit, change, input), swipes, view transitions and startup. It builds its handler maps by merging the `actions`, `submits`, `changes` and `inputs` objects each screen module exports (keyed by `data-act`), so a screen's handlers live next to its markup; screens call `render()` from `ui.js`, which `app.js` registers, and never import `app.js`. One module per screen or concern (`home.js`, `shelf.js`, `calendar.js` (month grid in Goal or Books mode, day panel, entry edit sheet, Reading log row), `log.js` (Reading log `#/log`, opened from the Calendar; reuses the Calendar's rows and edit sheet), `goals.js` (Goals tab: daily goal card, month and year cards, Deadlines, gear to Settings), `goalpages.js` (month page `#/month/YYYY-MM` and year page `#/year/YYYY`: goal slots, per-month goals, past months, year cover grid), `settings.js` daily goal, theme, shortcuts, backup and sync (not a tab: opened from the Goals gear, with a `back` control),
  `detail.js`, `badge.js` (opt-in app icon badge: 1 while today's goal is unmet, set on hide, pagehide and save; needs notification permission), `add.js` (add and edit form; on add only, the Open Library book lookup that fills title, author, pages and cover), `lists.js` (genre and source pick lists), `sheet.js` one-book log window, `recap.js` finish sheet (rating, note, date) and milestones, `news.js` What's new sheet (once per version after an update, and from Settings), `changes.js` the changelog (its top entry is the app version), `ui.js` shared helpers
  and toast, `store.js` the data blob); `index.html` shell and dialogs; `style.css`; `sync.js` encrypted sync client (key, upload, restore), `sync/` the Cloudflare Worker (`worker.js`, `worker.test.js`, `wrangler.example.toml`; the real `wrangler.toml` is gitignored); `sw.js` offline cache
  and update prompt (`icons/splash/` holds the iOS launch images, made by `node test/make-splash.mjs`, linked from `index.html`, deployed with `icons` but not in `FILES`; its `FILES` list must name every app file; `test/files.test.js` fails otherwise, and also when the deploy `cp` line in `checks.yml` misses a top-level app path).
- Markup is built with `html\`...\`` from `ui.js`: every interpolated value is escaped unless it came from `html` or `raw()`, arrays join, `null`/`undefined`/`false` render nothing. Never concatenate markup strings; never call `esc` inside `html`. A `0` renders, so use a ternary, not `n && html`...``.
- Screen state is one exported `view` object in `ui.js` (Shelf view and search, Calendar mode, Reading log shown, Goals goalEdit, month and day, entry being edited, book page editDay, editDate and open log, Add form draft cover and lookup rows, Settings keyShown, queued milestone, toast undo snapshot). Each field has a comment saying when it resets; `resetRouteView()` (called on every route change) restores the route-scoped ones. Assign fields directly; no setters. Timers, DOM handles and the log window's typed values stay in their modules.
- `test/` browser checks and the Playwright runner: `smoke.html` is the page shell (refuses to run off localhost because it
  clears storage) and runs the modules in `test/checks/` (one per area, shared helpers in `helpers.js`; each default-exports an async
  function). Before each module the page empties the iframe and clears localStorage and the cover store, so every module seeds its own data and passes the same alone as in the full run (no state is handed from one module to the next). A module that throws or fails to load is one FAIL line naming it and the run goes on; a module still running after the per-module limit (`LIMIT` in `run.mjs`, 60 s) is one FAIL line naming it and ends that page. Either way the page ends with DONE, and a last check
  requires every module to have run and made checks. Modules are named `NNN-name.js` (gaps of 10) and run in number order; `test/run.mjs` serves the folder listing as `checks/index.json`, so a new module needs no list edit, only a free number (two branches picking the same number is a rename, not a conflict in a shared file). An unnumbered module (`motion.js`) runs only when asked for (`?motion`); `?themes` selects `theme` by name without the prefix. `openspec/` specs and changes. `docs/` design notes.

## Data shape (version 2)

```
{ version: 2,
  settings: { goals: [{ from: null|'YYYY-MM-DD', pages: 10, minutes: 10 }],   // ordered; first has from: null
              shortcuts: { book: [10, 25], audio: [15, 30] },
              badge?: true,   // optional; app icon badge on, missing means off (needs notification permission)
              bookGoals?: { month: null|int, year: null|int, months?: { 'YYYY-MM': int>=1 } } },   // optional; missing means off. months = each month's own book goal; month = the old single goal, read only for the current month, never written
  books: [{ id, title, author, format: 'paper'|'ebook'|'audio', totalPages, startPage,
            status: 'reading'|'finished'|'paused'|'dnf'|'toread', pausedUntil: null|date,
            statusLog: [{ status, on, until? }], startedOn: null|date, finishedOn: null|date,
            rating: null|0.25..5 (steps of 0.25), target?: null|'YYYY-MM-DD' (finish by, reading books only), rereadOf?: id (re-read: the read it follows, may be deleted; each read is its own book), note, genre, series: null|{ name, no }, source, cover: null|string, createdOn }],   // cover: null, 'idb' (photo is in IndexedDB), or an inline data URL (older data, or a photo IndexedDB could not store)
  entries: [{ bookId, date, page, minutes: null|int }] }   // one per book per date
```

- **Audiobooks keep the page names.** For `format: 'audio'`, `totalPages` and `page` hold MINUTES (book length,
  position reached) and `read` (change in position) is minutes of audio. Entry `minutes` is time actually spent
  (it differs from the position change at 1.25x speed). Do not rename the fields; `logic.js` says the same.
- **Sync side key.** `reading-tracker-sync` holds `{ server, code, lastOk, dirty, error }`: the sync key (`<https address>/#<code>`), outside the blob and never in an export. `sync.js` encrypts the whole blob (HKDF-SHA256 for id, write token and AES-GCM key; helpers in `logic.js`) and uploads it ~10 s after a save (`store.js` `hooks.saved`); the Worker only sees id, token and ciphertext. The Worker address is never in the repo or the site.
- **What's new.** `reading-tracker-seen` holds the changelog version this device showed last (outside the blob, never exported or synced; `L.unseenChanges` picks what to show, a device with no books shows nothing and records the version). `test/smoke.html` sets it to the current version before each module, and `test/a11y.mjs` on load, so the sheet stays out of other checks.
- **Covers live in IndexedDB** (`covers.js`: database `reading-tracker-covers`, store `covers`, key = book id, value = data URL), loaded into
  an in-memory map before the first render; `cover: 'idb'` in the blob is the marker. Inline data URLs migrate there on load
  (write, confirm, then marker; on failure they stay inline). Export and sync upload inline the photos back (`L.withInlineCovers`), so
  files keep the old format; import and restore move them in again.
- **Book lookup.** The add form's search sends only the typed query to `openlibrary.org` (cover from `covers.openlibrary.org`, via archive.org), without cookies or referrer, and only on submit. It is network-only: `sw.js` skips other origins, so nothing is cached. The browser checks refuse every host but 127.0.0.1 (`test/run.mjs`), so lookup checks stub `fetch`.
- **Navigation.** Tab bar: Today, Calendar, Log button, Goals, Books (route `#/shelf`, `shelf.js`, `view.shelfView` keep the old name). Pushed screens (slide, edge-swipe strip, `back` control, `goals-back` or `book-back`): book page, Settings, month page, year page, Reading log (back falls to Calendar); Settings highlights no tab. A month's goal is set on its page, final once the month is over; the year goal on the year page.
- `toread` (shown "To read") is no longer offered: the add form always makes a reading book and the Shelf has no To read section.
  Books already saved as `toread` stay valid (`validateBlob`, no version change) and are listed in the Shelf's Paused fold as
  "not started" with Start. Such a book has no entries and stays off Home, the log window, goals, stats and the shelf summary until
  Start (`setStatus` to `reading` sets `startedOn` to today if empty).
- Finishing logs the rest: `finishRest` in `logic.js` saves an entry at `totalPages` on the finish date when the last position is below it
  (audiobooks: the missing minutes count as time listened), and `validateFinished` refuses a date before the last logged day.
- `finished` is shown as "Read", `dnf` as "DNF"; `paused` hides a book until `pausedUntil`
  (`setStatus`, `returnPaused`, `pauseEnd` in `logic.js`; the pause sheet is in `detail.js`, the return runs in `app.js`).
- Daily goal: an entry counts `max(pages read / goal pages, minutes / goal minutes)`; audiobook entries count minutes
  only (entry minutes, or the position change when empty); a day sums its entries and is met at >= 100%.
  Each day uses the goal that applied then (`goalOn`). Streaks, longest streak, days read this year, streak
  milestones and the backup rule count goal-met days (`dayProgress`); page milestones and page totals stay page-based
  (`pagesByDay`, which leaves audiobooks out, as does the page milestone; `countedOn` gives a day's pages and audio minutes for display).
- `logEntry` merges the same book and date (latest page, minutes summed); `editEntry` sets both. `validateBlob`
  in `logic.js` is the contract for this shape.

## Commands

- `just` lists the recipes below (`just setup`, `test`, `check`, `ci`, `serve`, `demo <day> <out>`, `release`).
- `just release` prints the newest version's release notes (`test/release-notes.mjs`: `js/changes.js` items, then commit subjects since the previous `v*` tag); `just release apply` creates the same release on the self-hosted git host with `tea` (login from `RT_TEA_LOGIN` in the gitignored `.env`), at the commit GitHub's `v<version>` tag names (so it runs after the deploy). The GitHub release is made by the `release` job in `checks.yml` after a deploy, when the version has none yet.
- `node --test test/files.test.js` sw.js `FILES` and the deploy `cp` line against the files on disk.
- `node --test js/logic.test.js` unit tests for `logic.js` (plain `node --test` would also start the browser checks in `test/`).
- `node test/run.mjs [--update] [--only a,b] [--shards N]` browser checks in WebKit. One-time setup:
  `cd test && npm install && npx playwright install webkit` (it serves the app with its own small node server). `--update` also checks the update prompt.
  `--only calendar,goalstab` runs just those modules (names without the number; skips the theme, motion and axe passes): use it while working on one screen, then run everything. The full run deals the numbered modules over `--shards` pages that run at once (default 4; `--shards 1` is one page, in order). A page that stops answering is a FAIL line naming the module it was running; nothing ends in a bare exit 1.
  CI (`.github/workflows/checks.yml`) runs the three `node --test` commands and this one on every push and pull request.
- `node --test sync/worker.test.js` Worker tests (in-memory KV). Deploy: `cd sync && npx wrangler deploy` (needs the gitignored `wrangler.toml` with the KV namespace id; allowed origins: `npx wrangler secret put ALLOWED_ORIGINS`). Never commit the Worker's URL, the account's subdomain or the namespace id.
- `miniserve --index index.html -p 8000 .` to try it locally (`brew install miniserve`; the tests do not need it).
- `node test/make-demo.mjs <YYYY-MM-DD> <out.json>` writes example data for a day (`docs/demo/reading-tracker-demo.json`
  is made for 2026-12-02: import it from Settings, then log today on the streak book and finish the near-done one).

## Workflow

- Every change goes through OpenSpec: a change under `openspec/changes/`, reviewed before `apply`.
- A change the reader would notice adds a plain sentence to `js/changes.js`: to the top entry, or a new top entry (`YYYY.MM.DD`, the release day) when the top one is already released. A new version shows the What's new sheet once and gets the releases.
- One change per session, on a branch named for the change, ideally in its own worktree. Do not merge to
  `main` yourself unless asked: the coordinating session orders merges, because a merge deploys (after the checks pass). `.github/workflows/checks.yml` holds both the checks and the deploy job; Pages source must be "GitHub Actions". `node test/run.mjs` also runs axe-core (`test/a11y.mjs`) on each main screen in light and dark and fails on serious or critical findings. Dependabot (`.github/dependabot.yml`) proposes weekly updates for `test/` npm and the workflow actions.
- Before handing back: `node --test js/logic.test.js`, `node --test test/files.test.js` and `node test/run.mjs --update` pass, new behaviour has a check
  in a `test/checks/` module, and screenshots at 390px in light and dark look right.

## iPhone gotchas found so far

- The keyboard overlays the page; keep Save inside the scrolling sheet (`visualViewport` lift in `app.js`).
- Grid items default to `min-width: auto`: use `minmax(0, 1fr)` tracks or long titles widen the screen.
- Double-tap zoom: `touch-action: manipulation` on the page and on every tap target.
- In the service worker, create the fetch promises synchronously; WebKit rejects late `waitUntil`.
- Updates arrive in the background; the app shows "New version ready" with Reload.
- Headless Chromium's `--virtual-time-budget` mode gives false failures with dialogs and service
  workers; trust the Playwright run.
- In JS, `String.replace` treats `$$` in the replacement as `$`; pass a function when inserting code.
