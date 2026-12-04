## Why

On the iPhone, going Back from a book page showed the book page jump to another scroll position for one frame before the list came back. The browser restores the previous entry's scroll on the old page before the app's `hashchange` handler renders the new screen.

## What Changes

- The app turns the browser's scroll restoration off (`history.scrollRestoration = 'manual'`) and keeps each address's scroll position itself.
- Leaving a pushed screen (book page, Settings, month, year, Reading log) for a tab screen returns that screen to its last scroll position; every other route change starts at the top, as before.

## Capabilities

### New Capabilities

### Modified Capabilities
- `offline-app`: adds a requirement for scroll on Back.

## Impact

- `js/app.js` hashchange handler; new check `test/checks/510-back-scroll.js`. No data change.
