## Why

The reader wants to pause the reading timer (a break should not count as reading time), and partial stars look wrong: a ¾ star is cut at ¾ of its width, but the star's right point holds little area, so it looks almost full (¼ looks almost empty).

## What Changes

- Log window timer: Pause between the clock and Discard; while paused the clock stops (muted), the label says "Paused", Resume replaces Pause, Discard stays. Paused time is not counted. A paused timer stays until Resume or Discard (no expiry).
- Another book's log window says "Timer paused on <title>"; the Today row mark says "Timer paused · N min".
- Partial stars are cut at the share of the star's area: ¼ → 36.6 %, ½ → 50 %, ¾ → 63.4 % of the star box width (measured on the SF ★ glyph iOS draws).

## Capabilities

### New Capabilities

### Modified Capabilities
- `reading-log`: pause and resume of the reading timer.
- `book-library`: partial stars filled by area.

## Impact

- `js/logic.js` (`timerEnd`, `pauseTimer`, `resumeTimer`, unit test), `js/store.js` (optional `pausedAt` on the timer key, outside the blob: no data-version change), `js/sheet.js`, `js/home.js`, `js/ui.js` (star fill table), `style.css` (muted paused clock and mark). Checks in `230-timer.js` and `140-bookpage.js`.
