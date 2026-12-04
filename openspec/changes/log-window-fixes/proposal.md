## Why

Two log window bugs on the phone:
- One tap on − or + often moves the position by 2. A touch fires `pointerleave` after `pointerup` and before `click`; the leave handler cleared the flag that tells the click its press already stepped, so the click stepped again. Desktop mice fire no leave there, so the checks passed.
- Clearing the prefilled Minutes (e.g. 33) with backspace brings 33 back: an empty field counted as "not edited", so the estimate was written in again.

## What Changes

- `js/sheet.js`: a leave or cancel clears the stepped flag only while the button is still pressed (the press slid off, no click follows).
- `js/sheet.js`: any edit of Minutes, clearing included, stops the estimate prefill for that window; an empty field saves no minutes.
- New check `test/checks/390-logfix.js`.

## Capabilities

### Modified Capabilities
- `reading-log`: one tap is one step on touch screens; a cleared Minutes field stays empty.

## Impact

`js/sheet.js`, `test/checks/390-logfix.js`. No data change.
