# Reading Tracker

A small offline web app for logging the pages you read each day: several books at once, a day
streak, a shelf of finished books, and simple stats. Built for one reader on an iPhone, installed
to the home screen. All data stays on the device.

Plain HTML, CSS and JavaScript. No dependencies, no build step.

## Run locally

```sh
miniserve --index index.html -p 8000 .
```

Then open <http://localhost:8000>. [miniserve](https://github.com/svenstaro/miniserve) is a small static
file server written in Rust: `brew install miniserve` or `cargo install miniserve`. (ES modules and the service worker need a server; opening
`index.html` as a file does not work.)

The service worker serves cached files first and refreshes them in the background, so while
developing, reload twice to see a change, or tick "Bypass for network" in the browser devtools.

## Test

```sh
node --test sync/worker.test.js  # the sync Worker
node --test test/files.test.js  # sw.js FILES and the deploy copy list name every app file
node --test js/logic.test.js # logic.js: pages, streaks, totals, estimates, milestones, import
node test/run.mjs --update   # browser checks in WebKit, plus the update prompt
```

One-time setup for the browser checks: `cd test && npm install && npx playwright install webkit`
(the runner serves the app itself; miniserve is only for trying the app by hand). The checks live in
`test/checks/`, one module per area, run by `test/smoke.html`. They clear the app storage, so
`smoke.html` refuses to run anywhere but localhost. GitHub Actions runs all three commands on every push and pull request. The browser checks include an axe-core accessibility pass over each main screen, in light and dark.

## Deploy

A push to `main` runs the checks and, only if they pass, GitHub Actions publishes the app files (not tests, docs or the Worker) to GitHub Pages (repository setting: Pages source "GitHub Actions"). Pull requests and other branches only run the checks. The next time the app is opened
online, the service worker downloads the new files and the app shows "New version ready" with a
Reload button. Without tapping it, the new version starts on the next cold start.

## Layout

- `js/logic.js`: pure functions, no DOM or clock; everything derived from the stored entries
- `js/app.js` and the other modules in `js/`: screens, events, storage (one JSON blob in `localStorage`)
- `js/sync.js`, `sync/`: encrypted sync client and its Cloudflare Worker
- `sw.js`, `manifest.webmanifest`, `icons/`: installable, offline
- `openspec/`: specs and change history; `docs/`: design notes

## Sync

Optional, off by default. Settings → Sync keeps an encrypted copy of the data on a small Cloudflare Worker (`sync/`, free plan, Workers KV), so a lost phone loses nothing. The Worker stores one blob per anonymous id and cannot read it. Turn on asks once for the Worker's address and shows the sync key (`<address>/#<code>`): save it somewhere safe, it is the only way to restore. The address is never in this repo or the site.

While sync is on, a save uploads about 10 seconds later; a failed or offline upload retries when the app opens or comes back online. The server keeps the latest copy and one per day for 7 days. On a new phone: Settings → Sync → Restore from sync, paste the sync key.

Set up your own Worker:

```sh
cd sync
cp wrangler.example.toml wrangler.toml     # gitignored; put your KV namespace id in it
npx wrangler kv namespace create SYNC      # prints the id
npx wrangler deploy
printf 'https://<you>.github.io' | npx wrangler secret put ALLOWED_ORIGINS
```

Restoring a day copy by hand (from this folder, with a placeholder address and your code):

```sh
CODE=ABCD-EFGH-IJKL-MNOP-QRST-UV
ID=$(node -e "import('./js/logic.js').then(async (L) => console.log((await L.deriveSync(process.argv[1])).id))" $CODE)
curl https://<worker-address>/d/$ID/2026-12-01 -o copy.bin    # the last 7 days; /v/$ID is the latest
node -e "import('./js/logic.js').then(async (L) => { const k = await L.deriveSync(process.argv[1]); process.stdout.write(await L.decryptText(k.key, require('fs').readFileSync('copy.bin'))); })" $CODE > restored.json
```

Then Stats → Import on `restored.json`. The copy is a 12-byte IV followed by the AES-GCM ciphertext; the id, write token and key are separate HKDF-SHA256 derivations of the code.

## Backup

Stats → Export saves everything as one JSON file; Import replaces everything with such a file.
