## Why

After back-scroll, the reader still saw the book page jump for one frame when tapping Back to a scrolled list. On the iPhone, changing the page's scroll inside a view transition shifts the old snapshot for a frame. The slide's callback renders the list and scrolls to its saved place in the same step, so the old book page image moves by that distance.

## What Changes

- During a push or pop slide the page keeps its current scroll. The new screen is offset with `position: relative; top` so it shows at its target place, and the real scroll is set when the transition finishes (same frame as removing the offset, so nothing moves).
- Renders without a slide are unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `offline-app`: the scroll on Back requirement also covers slides.

## Impact

- `js/app.js` hashchange handler; `test/checks/motion.js` (the slide checks, run with `?motion`). Cause inferred from the reader's recording; desktop WebKit does not show the flash, so the phone is the final check.
