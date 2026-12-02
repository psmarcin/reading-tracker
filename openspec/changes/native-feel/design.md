## Context

Small iOS polish on a vanilla ES-module PWA. Tests run in desktop WebKit through Playwright, so touch-only behaviour must be reachable with synthetic pointer events, and anything iPhone-specific goes on the phone checklist.

## Goals / Non-Goals

**Goals:** native gestures for sheets and back, motion on push and pop, pressed state, no accidental selection, Dynamic Type within bounds, no theme flash.

**Non-Goals:** launch images, a translucent status bar, stopping the page bounce, swipe back on forms or tabs.

## Decisions

- **Pointer events for gestures.** One small helper (in `ui.js`) tracks a vertical drag on a dialog's top strip: a listener delegated on the dialog element, because `sheet.js` re-renders the form and its grab bar. The top strip gets `touch-action: none` and a taller hit area than the visible bar. Drag uses `transform`; past a quarter of the height or a quick flick it calls `dlg.close()` so the existing close handlers run (unlock, scroll restore); the inline transform is cleared on close and on snap back. Pointer events, not touch events, because desktop WebKit can dispatch synthetic `PointerEvent`s in the smoke checks.
- **Edge swipe via the screen's own Back.** A thin fixed strip at the left edge (`touch-action: pan-y`, so Safari does not cancel the pointer) listens for a rightward drag and calls `app.querySelector('.back')?.click()`. Each screen keeps its own target (book page: Home or Shelf by status; Reading log: history back). The strip exists only on `#/book` and `#/log`; add and edit have no `.back`, so typed changes are safe.
- **View Transitions only for push and pop.** `render()` stays synchronous. The hashchange handler wraps render in `document.startViewTransition` only when: supported, Reduce Motion off, no dialog open, and the change is into or out of `book` or `log`. A class on `<html>` (`push` or `pop`) picks the slide direction in CSS. `nav` and `#update` get their own `view-transition-name` so they stay still. Because the transition callback runs asynchronously, everything else (tab switches, code that sets `location.hash` and reads the DOM next) keeps the synchronous path.
- **Pressed state.** iOS applies `:active` on touch only when a touch listener exists, so app.js adds `document.addEventListener('touchstart', () => {}, { passive: true })`. CSS adds `:active` to cards, list rows, `a.back`, `.back` and nav links (scale or dim, no motion under Reduce Motion beyond an opacity change).
- **No selection** with `-webkit-user-select: none; -webkit-touch-callout: none` on `button, a, nav, .cover, .card, .grab` only; never on `body`, `main` or `dialog`, where iOS can stop inputs taking text.
- **Dynamic Type by probe.** A hidden element with `font: -apple-system-body` is measured; the root font size becomes `clamp(16, size * 16 / 17, 20)` px (the iPhone default body size is 17 px). Re-read on `visibilitychange`. `body` switches from `16px` to `1rem`. Desktop WebKit reports about 13 px, which clamps to 16, so tests see today's layout.
- **Theme before paint.** A short inline script in `<head>` reads the theme from the stored blob and sets `data-theme` on `<html>` before the stylesheet paints; `applyTheme` stays as is. Wrapped in `try` so bad storage never blocks launch.

## Risks / Trade-offs

- [View transition timing breaks checks] -> only push and pop use it; it is its own task and can be dropped alone.
- [Real touch differs from synthetic pointer events] -> phone checklist: swipe down, edge back, pressed state, large text size.
- [Larger text wraps more] -> capped at 20 px; screenshots at 20 px in the checks.
