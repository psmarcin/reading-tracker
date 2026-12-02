## Why

In light mode the orange on filled buttons and the + button is dark and heavy. The reader also cannot choose a look: the app only follows the phone's appearance.

## What Changes

- Light mode: filled orange surfaces (buttons, the + button, selected pills) use a brighter orange with dark text on it. Orange used as text on a light background stays a darker orange. Dark mode is unchanged.
- New Theme setting in Settings: System (default), Light, Dark. It applies at once and is kept in the data blob as `settings.theme`.
- Exports carry the theme; exports made before this change (no theme) still import and mean System.
- The browser bar colour follows the chosen theme.

## Capabilities

### Modified Capabilities
- `offline-app`: the light and dark requirement now covers the brighter light-mode orange and the chosen theme; new requirement for the Theme setting.
- `data-backup`: export and import carry the theme; older exports still import.

## Impact

`style.css` (tokens, own block at the end), `logic.js` (`defaultSettings`, `validateBlob`), `settings.js` (Theme section and applying it), `app.js` (apply on start, import and change), `index.html` (theme-color metas), `logic.test.js`, `test/smoke.html`. No data-version change: `settings.theme` is optional.
