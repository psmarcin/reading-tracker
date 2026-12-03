## 1. Theme, text size, pressed state, no selection

- [x] 1.1 Inline `<head>` script sets `data-theme` from the stored blob before paint (try/catch); check: with Dark stored, `data-theme` is set on first load
- [x] 1.2 Dynamic Type probe in `app.js`: root font size `clamp(16, size * 16/17, 20)` px, re-read on `visibilitychange`; `body` uses `1rem`; check: root is 16 px in WebKit, and the clamp math in a small check
- [x] 1.3 Passive `touchstart` listener and `:active` styles for cards, list rows, Back and nav links
- [x] 1.4 `-webkit-user-select: none; -webkit-touch-callout: none` on `button, a, nav, .cover, .card, .grab`; check: computed style on a button is none and on an input is not

## 2. Swipe down to close

- [x] 2.1 Pointer drag helper in `ui.js`, delegated on the log, entry and pause dialogs; taller top strip with `touch-action: none`; close past a quarter or on a flick, snap back otherwise, clear the transform on close
- [x] 2.2 Checks with synthetic pointer events: long drag closes the log window without saving, short drag keeps it open, reopen has no transform

## 3. Edge swipe back

- [x] 3.1 Left-edge strip on `#/book` and `#/log` calls the screen's `.back`; check: swipe on a reading book's page shows Home, and the edit form ignores it

## 4. Screen slide

- [x] 4.1 `startViewTransition` only for push and pop into or out of `book` and `log`, when supported, Reduce Motion off and no dialog open; `push`/`pop` class; `view-transition-name` on `nav` and `#update`; tab switches stay synchronous
- [x] 4.2 Check: tab switch renders synchronously; opening a book ends on the book page

## 5. Verify

- [x] 5.1 `node --test logic.test.js` and `node test/run.mjs --update` pass; screenshots at 390 px light and dark, also at 20 px base text
- [x] 5.2 Phone checklist (real touch): swipe down on each sheet, edge back, pressed state, slide, larger text size, Dark theme launch on a light phone (moved to docs/phone-check.md)
