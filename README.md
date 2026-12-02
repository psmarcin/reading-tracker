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
node --test                  # logic.js: pages, streaks, totals, estimates, milestones, import
node test/run.mjs --update   # browser checks in WebKit, plus the update prompt
```

One-time setup for the browser checks: `brew install miniserve`, then
`cd test && npm install && npx playwright install webkit`. The checks clear the app storage, so
`test/smoke.html` refuses to run anywhere but localhost.

## Deploy

GitHub Pages serves the `main` branch root. Push to `main`; the next time the app is opened
online, the service worker downloads the new files and the app shows "New version ready" with a
Reload button. Without tapping it, the new version starts on the next cold start.

## Layout

- `logic.js`: pure functions, no DOM or clock; everything derived from the stored entries
- `app.js`: screens, events, storage (one JSON blob in `localStorage`)
- `sw.js`, `manifest.webmanifest`, `icons/`: installable, offline
- `openspec/`: specs and change history; `docs/`: design notes

## Backup

Stats → Export saves everything as one JSON file; Import replaces everything with such a file.
