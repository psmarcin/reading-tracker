## Date pickers

iOS opens its date popover when the empty input is tapped, selects today and fires `change`. The handler saved and called `render()`, which replaced the focused input and closed the popover. New helper `whenBlurred(el, fn)` in `ui.js`: runs `fn` now when `el` is not focused, else once on `focusout` (a flag stops several changes from queuing several renders).

- Finish by: validate and save on every change, render via `whenBlurred`.
- Pause until a date: closing the sheet and leaving the page would also kill the popover, and the first value is iOS's autofill. The whole action is deferred to blur and reads the final value then.
- Log window Other day: `setDate` rebuilds the sheet (the input included), so it is deferred the same way.
- Not changed: the Started/Finished edit form (submit with a Save button), the add form (read on submit), the recap finish date (change only resets the value, no render).

WebKit in the test runner cannot open the iOS popover, so the check dispatches `change` while the input is focused and asserts the same element is still connected, the value is saved, and the re-render happens after blur.

## Log button shadow

The coloured halo (`0 8px 20px` accent at 45%) hangs half outside the frosted nav (`backdrop-filter: saturate(160%) blur(18px)`) over scrolling content. The cause of the shimmer is not proven; the halo crossing the backdrop edge is the likely suspect. The fix replaces it with a smaller neutral shadow (`0 4px 12px rgb(0 0 0 / .3)`) in both themes and leaves the backdrop-filter alone. If the shimmer persists, the backdrop-filter is next.

## Shelf summary

`yearSummary` summed `totalPages - startPage` over every finished book, so audiobook minutes counted as pages. Now `pages` is the sum of `totalPages` of finished paper and e-books (full length, the start position no longer subtracts), and a new `minutes` is the sum of `totalPages` of finished audiobooks. Callers: `shelf.js` (shows both), `goals.js` (count and rating only), `test/make-demo.mjs` (prints the object). Display: `N pages · H h listened`, whole hours from 60 minutes, minutes below, nothing when 0.
