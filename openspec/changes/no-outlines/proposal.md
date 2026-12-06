## Why

Reader feedback: remove the outline around the stars completely, and the black ring the Calendar draws around today.

## What Changes

- Stars (rating on a book's page, stars on the shelf, month and year pages) have no outline in light mode either; the `--star-edge` token and its text stroke are removed. Dark mode already had none.
- Calendar: a chosen day that is today shows only its gold today ring, without the dark selection ring. Any other chosen day keeps the dark ring, so the reader still sees which day the panel shows.

## Capabilities

### New Capabilities

### Modified Capabilities
- `offline-app`: stars have no outline in light mode.
- `reading-calendar`: today, when chosen, has no selection ring.

## Impact

- `style.css`; checks `470-lightcolours.js`, `340-calendar.js`. No data change.
