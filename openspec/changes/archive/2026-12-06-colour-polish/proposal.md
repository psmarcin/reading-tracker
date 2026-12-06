## Why

Reader feedback after using the light theme: the text beside the Books count floats in its middle instead of resting on the number; the home-screen icon is a darker brown-orange than the app's orange; and the dark mustard used for the today ring, the star outline and the listening bar looks dirty in light mode.

## What Changes

- The Books lead text ("books this year" and the average) sits on the count's baseline: its last line ends level with the bottom of the number.
- The app icon (and the iOS launch images, which show it) uses the app's fill orange `#e8622c`. `test/make-splash.mjs` now also writes the three icon PNGs from `icons/icon.svg`.
- Light mode only: the today ring (7-day dots, Calendar) becomes indigo `#4f46e5`; the star outline becomes the small-text orange `#c2410c`; the listening colour (Reading vs listening bar, its key) and the small "waiting" text (paused note, "not started" pill) become indigo `#4338ca`. The token `--gold-line` is renamed `--today-ring`. Dark mode does not change.

## Capabilities

### New Capabilities

### Modified Capabilities
- `book-library`: the shelf lead aligns to the count's baseline instead of its middle.
- `offline-app`: light-mode star outline, today ring and listening colour; the app icon colour.

## Impact

- `style.css` (tokens, `.lead`), `icons/icon.svg` and the PNGs in `icons/` and `icons/splash/`, `test/make-splash.mjs`. Checks `470-lightcolours.js`, `570-one-orange.js`. No data change.
- An installed home-screen icon is captured when the app is added; the new icon may only show after removing and re-adding it.
