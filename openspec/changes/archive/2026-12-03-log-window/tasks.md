# Tasks

## 1. Logic

- [x] 1.1 Add helpers for the window: `prefillMinutes(data, book, date, position)` (audiobook = change, book = pace × pages, else null) and `applyShortcut(position, step, bounds)`; verify `node --test logic.test.js` cases for both prefill kinds, no pace yet, adding to a typed value, clamping

## 2. Window

- [x] 2.1 Rewrite `sheet.js`: book list step (Log button, day bars, 2+ books), one-book form in the brief's order, Page / Current position (h + min for audiobooks), shortcuts from settings, Minutes with prefill, live pages read and goal share, same-day notice; verify browser checks for every "Log sheet", "Date selection" and new reading-log scenario
- [x] 2.2 Finished button saves and opens the recap; recap's last button says "Done"; verify the "Finished from the log window" and existing finish scenarios
- [x] 2.3 Screen-jump fix (scroll lock, `preventScroll`, keyboard lift via CSS variable); verify in WebKit that `scrollY` and the home layout are unchanged after open/type/close

## 3. Ship

- [x] 3.1 `node --test logic.test.js`, `node test/run.mjs --update` and `openspec validate log-window --strict` pass; screenshots at 390px in light and dark of the list, a paperback, an audiobook and the same-day notice
- [x] 3.2 On the iPhone (after merge by the coordinating session): no screen jump; tapping the position opens the keyboard and Save stays reachable; Other opens the native date picker; the recap fills the screen; install and offline still work (moved to docs/phone-check.md)
