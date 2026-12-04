## Why

The home-screen app opens on a blank white (or dark) flash before the first screen, and nothing on the icon says whether today's reading is still to do. A launch image with the app icon and an opt-in icon badge make the app feel finished on iPhone.

## What Changes

- Launch screens: portrait `apple-touch-startup-image` PNGs for current iPhones, light and dark, made by a committed generator script and linked from `index.html` with exact media queries. Not precached by the service worker.
- App icon badge (opt-in): a Settings toggle shows 1 on the home-screen icon while today's goal is not met. Needs notification permission; the app sends no notifications. Stored as optional `settings.badge` (data stays version 2).
- Pure decision `badgeCount` in `logic.js`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `offline-app`: ADDED launch screens requirement.
- `settings`: ADDED badge setting requirement.
- `daily-goal`: ADDED badge-follows-goal requirement.

## Impact

- New `icons/splash/*.png`, `test/make-splash.mjs`, `js/badge.js`, check module `test/checks/440-launchbadge.js`.
- `index.html`, `js/settings.js`, `js/logic.js` (`validSettings`, `badgeCount`), `js/app.js`, `sw.js` FILES (badge.js only), `test/files.test.js` (icons folder now holds a subfolder), `CLAUDE.md`.
- Old exports stay valid; a blob with `badge` is rejected by older builds only if they validated unknown keys (they do not).
