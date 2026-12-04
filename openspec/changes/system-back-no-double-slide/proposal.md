## Why

Going back from a pushed screen (month or year page, book page, Settings) with the system back swipe animates twice on the phone: the system slides the previous page in under the finger, then the app's own view transition slides it again. The app's Back control and edge strip are taps; the system gesture is not.

## What Changes

- `js/app.js` remembers the time of the last click (the Back control, the edge strip, tabs and links are all clicks) and the `hasUAVisualTransition` flag of the last `popstate`.
- A pop (pushed screen to a tab) that the browser already animated, or that no click started in the last second, renders at once with no view transition.
- Push transitions, and pops started by Back or the edge strip, are unchanged.

## Capabilities

### Modified Capabilities
- `offline-app`: screens slide only when the app started the navigation.

## Impact

`js/app.js`, `test/checks/motion.js`. No data change.
