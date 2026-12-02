## Why

The app works well but still feels like a web page in places: sheets only close with a button or a tap outside, there is no swipe back, screens swap with no motion, held buttons give no feedback on iPhone, a long press selects text, the text ignores the iPhone's text-size setting, and a forced theme can flash the other theme on launch. Small, native fixes close most of that gap.

## What Changes

- Swipe down on the top strip of the log window, the entry edit sheet and the pause sheet closes it, like an iOS sheet.
- Swipe from the left edge goes back on the book page and the Reading log, the screens that have a Back control.
- Opening a book or the Reading log slides in, Back slides out (View Transitions). Tabs switch without motion. No motion with Reduce Motion or where unsupported.
- Held buttons, cards, list rows and tab bar links show a pressed state on iPhone.
- Long-pressing buttons, links, covers, cards and the tab bar does not select text or open the callout. Text fields, notes and other text stay selectable.
- The text follows the iPhone text-size setting between 16 px and 20 px; the default setting looks exactly as today.
- The chosen theme is applied before the first paint, so a forced Light or Dark theme does not flash the other one on launch.

Left out: launch images (they need one exact image per iPhone screen size and theme), the black-translucent status bar (it forces white status-bar text, unreadable in light mode), and stopping the page bounce (the native bounce is the iOS feel).

## Capabilities

### New Capabilities

### Modified Capabilities
- `offline-app`: adds iPhone-native gestures, motion, pressed state, text size and launch theme.

## Impact

`app.js` (router transition, edge swipe, text size, touchstart), `sheet.js`, `log.js`, `detail.js` or a shared helper in `ui.js` (swipe down), `index.html` (inline theme script), `style.css` (pressed state, no-select, transitions), `test/smoke.html`. No data change, no new dependency.
