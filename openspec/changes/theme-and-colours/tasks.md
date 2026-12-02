# Tasks

## 1. Logic

- [ ] 1.1 `validateBlob` accepts `settings.theme` of system, light or dark, treats a missing value as system, rejects other values; verify `node --test logic.test.js` for the theme tests

## 2. Colours

- [ ] 2.1 Light-mode tokens: fill #f0703f with #1c0c06 text, `--accent-ink` for orange text; verify the contrast checks in `test/smoke.html` ("Light orange")

## 3. Theme setting

- [ ] 3.1 `data-theme` token switching in CSS, `applyTheme` (attribute and theme-color metas), applied at start and after import; verify the browser checks for "Forced dark", "Forced light" and "System follows the phone"
- [ ] 3.2 Theme panel in Settings (System, Light, Dark), saved to `settings.theme`; verify the browser checks for "Choose a theme", "Theme survives restart" and "Theme in export"

## 4. Ship

- [ ] 4.1 `node --test logic.test.js`, `node test/run.mjs --update`, `openspec validate --specs --strict` and `openspec validate theme-and-colours --strict` pass; screenshots at 390px light and dark of Home and Settings look right
