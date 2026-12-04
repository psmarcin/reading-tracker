## Why

A book with a long title and no photo gets a generated cover that grows past its column: on the Goals card and the month page its slot cover is wider and taller than the empty slots and covers the next one. The title text's long words set a min-content width that the slot's grid children did not limit.

## What Changes

- `style.css`: generated cover titles may break anywhere (`overflow-wrap: anywhere`, `min-width: 0`), and the slot cover wrapper has `min-width: 0`, so a cover always fits its slot.
- New check `test/checks/420-coverwidth.js`.

## Capabilities

### Modified Capabilities
- `book-goals`: month slots keep every cover inside its slot.

## Impact

`style.css`, `test/checks/420-coverwidth.js`. No data change.
