## Why

The reader did not like the indigo that replaced the mustard in light mode (colour-polish) and asked for a shade of yellow or orange instead.

## What Changes

- Light mode only. The today ring becomes a clean warm amber `#d57000` (3.1:1 on the card). The listening colour (Reading vs listening bar and its key) becomes the star gold `--star`, as in dark mode. The small "waiting" text (paused note, "not started" pill) becomes a deep orange `#b93d0b` (4.8:1 on card2). The star outline stays `#c2410c`.
- Dark mode does not change (its listening colour was already the star gold).

## Capabilities

### New Capabilities

### Modified Capabilities
- `offline-app`: light-mode today ring, listening colour and waiting text are warm instead of indigo.

## Impact

- `style.css` tokens and the two listening rules; check `470-lightcolours.js`. No data change.
