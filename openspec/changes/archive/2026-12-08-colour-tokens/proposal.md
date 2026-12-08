## Why

Colours were declared three times (light, forced dark, system dark) plus loose literals for shadows, the dialog backdrop, cover shading and the theme-color bar. The owner asked for named variables reused everywhere, never a colour declared on its own.

## What Changes

- `style.css` starts with one palette: every literal colour once, named by hue and shade (`--orange-500`, `--navy-950`, …). Role tokens (`--bg`, `--accent`, `--star`, …) follow, each `light-dark(<light>, <dark>)`, so the dark block and the system-dark media copy are gone; `data-theme` only sets `color-scheme`.
- New role tokens replace the loose literals: `--shadow-ink`, `--lift` (Log button shadow), `--scrim` (dialog backdrop), `--cover-shade`, `--cover-shade-soft`, `--cover-ink`.
- `settings.js` reads the theme-color bar values from the palette; `make-splash.mjs` reads the launch-image backgrounds from it.
- A guard in `test/files.test.js`: no colour literal in `style.css` outside the palette, none in app scripts (the generated cover colours excepted), and the `index.html` theme-color metas and manifest colours must be palette entries.
- No visible change: screenshots of five screens in light and dark are pixel-identical to before.

## Capabilities

### New Capabilities

### Modified Capabilities
- `offline-app`: colours come from one palette and light-dark role tokens.

## Impact

- `style.css`, `js/settings.js`, `js/add.js` (comment), `test/make-splash.mjs`, `test/files.test.js`, `test/checks/helpers.js` (`tokHex`), checks 470, 480, 570; `CLAUDE.md`. Needs Safari 17.5+ (`light-dark()`). No data change.
