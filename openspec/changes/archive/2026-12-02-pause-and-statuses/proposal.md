# Proposal

## Why

Their brief: pausing is a tidying tool that moves a book off Home for a while and brings it back by
itself; quitting is a separate status (DNF). The data and logic exist (`setStatus`, `pausedUntil`,
`returnPaused` from `data-model-v2`); the screens and the automatic return do not.

## What Changes

- On a reading book's page, Pause offers: 1 week, 1 month, Indefinitely, Quit reading (DNF).
- Paused and DNF books leave Home; their page shows Resume.
- On opening the app, books whose pause has ended return to Currently Reading, with one message that
  names them (handles several at once).
- Every status change is recorded with its date (already in the data; not shown yet).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `book-library`: "Abandon and resume" is replaced by pausing, quitting and resuming, plus the
  automatic return.

## Impact

`detail.js` (Pause / Resume buttons and the options sheet), `app.js` (returnPaused on load and on
coming back to the app), `shelf.js` (lists Paused and DNF until `shelf-v2`), `style.css`,
`test/smoke.html`.
