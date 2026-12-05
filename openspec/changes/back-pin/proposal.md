## Why

Tapping Back on iPhone still makes the screens jump for a moment during the slide. Swiping back is fine, because it shows the list at once without the app's slide. An on-device log showed that iPhone restores the page scroll by itself on Back, even with the browser's restore off, first held at the short book page's end and then at the list's place. The slide placed both screens relative to the page scroll, so each of these changes moved them. The previous change (waiting for the scroll to settle) did not help: the scroll was never stale.

## What Changes

- While a slide runs, both screens are pinned to the screen (`position: fixed` at their own scroll offset), so the page has nothing to scroll and a scroll change moves neither. When the slide ends the screen is unpinned and the scroll set, in one step.
- The wait for the scroll to settle is removed.

## Capabilities

### New Capabilities

### Modified Capabilities
- `offline-app`: "Scroll on Back" says both screens stay pinned during a slide; "Slide waits for the scroll to settle" is removed.

## Impact

- `js/app.js` hashchange handler. `test/checks/580-back-settle.js` becomes `580-back-pin.js`. No data change.
