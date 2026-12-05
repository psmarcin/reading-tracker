## Why

The reader noticed that the oranges in light mode differ. They do: light mode uses four oranges.
- `--accent` #f0703f fills buttons, the Log button and progress bars.
- `--accent-big` #ee6a37 colours the Books count.
- `--accent-big-card` #e8622c is used for the finish recap number, the streak flame and the streak track.
- `--accent-ink` #c2410c colours small orange text and thin lines.

The first three were tuned per background to reach 3:1 contrast, and side by side they read as near misses rather than one colour. She also asked for the "books this year / average" text to line up with the big count: today it sits on the number's baseline, low and to the side.

## What Changes

- **Light mode has one fill orange, #e8622c,** for buttons, the Log button, progress bars, the Books count, the recap number, the flame and the streak track. It is 3.38:1 on the page and 3.07:1 on cards, so the big numbers keep 3:1 on both, and the dark button text on it is 5.63:1. `--accent-big` and `--accent-big-card` are removed; everything uses `--accent`.
- **`--accent-ink` (#c2410c) stays for small orange text and thin lines** (Back, links, percentages, Deadlines' needs). Small text needs 4.5:1, which no orange as light as the fill reaches.
- **Dark mode is unchanged.** It already uses one orange, #ff7a59, for all of these.
- **The Books lead's two text lines are centred vertically against the count** instead of sitting on its baseline.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `offline-app`: "Light-mode orange numbers and gold stars". Big numbers use the single accent fill orange, not a near match.
- `book-library`: an added requirement for the shelf lead alignment.

## Impact

- `style.css` tokens and their uses; `js/recap.js` (the flame's fill).
- `test/checks/470-lightcolours.js` follows the new token. New check module `test/checks/570-one-orange.js`.
