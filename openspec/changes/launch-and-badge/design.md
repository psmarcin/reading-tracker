## Context

iOS shows a launch image from `apple-touch-startup-image` links, chosen by device size, pixel ratio, orientation and colour scheme. The Badging API (`navigator.setAppBadge`) works for installed web apps once notification permission is granted.

## Decisions

- **Generator**: `test/make-splash.mjs` renders each size in Playwright WebKit (page background plus `icons/icon.svg` at 22% of width, rounded corners), then shrinks the PNGs with `pngquant` when it is installed. Output `icons/splash/<w>x<h>-<light|dark>.png`, 22 files. Mostly flat colour, so they stay small.
- **No precache**: iOS reads the images when the app is added or launched online. They are deployed because the deploy step copies `icons` recursively. `test/files.test.js` listed every entry of `icons/` as an app file; it now skips subfolders (files only), so `sw.js` FILES stays unchanged for the images.
- **Badge module**: `js/badge.js` owns the permission request, the update and the listeners. It chains onto `hooks.saved` (set by `sync.js`) instead of replacing it, and listens for `visibilitychange` (hidden) and `pagehide`. Every call is in try/catch.
- **Decision**: `L.badgeCount(days, today)` returns 0 when today's progress is met, else 1. Days come from `dayProgress(data)`.
- **Enabled** means `settings.badge === true` and `Notification.permission === 'granted'`. When not enabled, the badge is cleared.
- **Setting shape**: optional boolean `settings.badge`; absent means off; turning off deletes the key. `validSettings` accepts undefined or a boolean.
- **Toggle UI**: a checkbox row in a new Settings panel, only rendered when `'setAppBadge' in navigator`. The tap calls `Notification.requestPermission()`; denied leaves it off and shows a message in the panel.

## Risks

- Permission prompts only appear from a user gesture: the request runs directly in the change handler.
- Badge shows after the app is hidden, so a goal met by an edit while open is only cleared on the next hide or save.
