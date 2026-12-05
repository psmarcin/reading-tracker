## Why

On iPhone, Back from a book page sometimes jumps for a moment: the book page snaps to its top as the slide starts, and the list behind it shows too far down until the slide ends. A screen recording and an on-device log showed that the page's scroll value read right after a scroll can be out of date. The slide uses that value to place both screens, so a stale value moves both.

## What Changes

- Before a slide starts, the app waits until the page's scroll value is the same for two frames in a row, for at most 150 ms, and only then reads it to place the screens.
- A list's saved scroll position, kept when opening a pushed screen, uses the same settled value.

## Capabilities

### New Capabilities

### Modified Capabilities
- `offline-app`: a new requirement, "Slide waits for the scroll to settle".

## Impact

- `js/app.js` hashchange handler. A new browser check `test/checks/580-back-settle.js`. No data change.
