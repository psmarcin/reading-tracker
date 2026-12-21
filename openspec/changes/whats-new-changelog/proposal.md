## Why

After an update nobody knows what changed: the app only says "New version ready", and there are no tags or releases on GitHub or git.pshome.pl (issue https://git.pshome.pl/psmarcin/reading-tracker/issues/2).

## What Changes

- New `js/changes.js`: the changelog, newest first, `[{ version: 'YYYY.MM.DD', items: ['plain sentence', …] }]` (optional `.N` suffix for a second release on one day). Its top entry is the app version. A user-visible change adds or extends the top entry.
- After an update, on the first open whose version differs from the last one shown, a "What's new" sheet lists the unseen versions' items (newest first, at most 5 versions) with a Close button. Shown once per version.
- A fresh install (no saved books) shows nothing and just records the version. The reader's first open after this ships shows the seeded entry once.
- Settings: a "Version 2026.12.21 · What's new" row that reopens the sheet (latest 5 versions).
- Releases: after a successful deploy, CI creates GitHub release `v<version>` when it does not exist yet; notes = the version's items plus a "Code" list of commit subjects since the previous `v*` tag. `just release` prints the same notes; `just release apply` creates the matching release on git.pshome.pl with `tea`.

## Capabilities

### New Capabilities
- `whats-new`: the app version, the What's new sheet after an update and in Settings, and release notes on GitHub and git.pshome.pl.

### Modified Capabilities

## Impact

- New: `js/changes.js`, `js/news.js` (sheet and its actions), `test/release-notes.mjs`, check `test/checks/650-whats-new.js`.
- Changed: `index.html` (`#news` dialog), `js/app.js` (show after the first render), `js/settings.js` (version row), `js/logic.js` and `js/logic.test.js` (`unseenChanges`, changes.js shape), `sw.js` FILES, `.github/workflows/checks.yml` (a `release` job after `deploy`, the only one with `contents: write`), `justfile`, `CLAUDE.md`.
- Data: the blob is unchanged (version 2). New side key `reading-tracker-seen` (last version shown), like `reading-tracker-sync`: outside the blob, not exported, not synced.
