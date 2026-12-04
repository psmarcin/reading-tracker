## 1. Launch screens

- [x] 1.1 `test/make-splash.mjs`: render the 11 sizes in light and dark to `icons/splash/`, shrink with pngquant when present.
- [x] 1.2 Generate the PNGs; look at one light and one dark.
- [x] 1.3 `index.html`: one startup image link per size and scheme.
- [x] 1.4 `test/files.test.js`: count files only in `icons/`; confirm the deploy `cp` line copies `icons`.

## 2. Badge

- [x] 2.1 `js/logic.js`: `badgeCount`; `validSettings` accepts optional boolean `badge`; unit tests.
- [x] 2.2 `js/badge.js`: support check, enable/disable with permission, update, listeners, chain `hooks.saved`; list it in `sw.js` FILES; start from `app.js`.
- [x] 2.3 `js/settings.js`: badge panel and `badge` change handler; style if needed.

## 3. Checks and docs

- [x] 3.1 `test/checks/440-launchbadge.js`: startup links, toggle hidden when unsupported, granted (unmet sets 1, met clears), denied stays off.
- [x] 3.2 `CLAUDE.md`: layout (icons/splash, generator, badge.js) and data shape (`settings.badge`).
- [x] 3.3 Run the three test commands; screenshots of Settings at 390px light and dark.
