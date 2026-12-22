## Why

The reader likes the estimate on Today, but it is far too slow for a recently started book, or missing. A book read at 60 to 70 pages a day with 150 pages left says "about 12 days".

Two causes in `js/logic.js`:
- `pace` always divides by 14 days, also when the book has only been read for 4. The days before the book was started count as days without reading.
- The first entry is ignored and 3 more reading days are needed, so nothing shows until the 4th logged day. A fast reader is nearly done by then.

## What Changes

- The estimate shows from the first log. Until the book has a later reading day, the pace is the first entry spread over the days since it, that day included.
- From the next reading day on, the first entry is left out (it can be a catch-up of many days) and the pace counts from the day after it, at most the last 14 days. Days without reading in that span still count.
- Today counts once it has an entry in that book, so the estimate does not get worse each morning.
- Example: 60, 60, 60 and 70 pages on four days in a row, 150 left: "about 3 days" instead of "about 12 days". After the first 60 of 400 pages: "340 left · about 6 days".
- Known limit: when the first log is a catch-up (page 300 of 400 on day one) the estimate is too short ("about 1 day") until the next reading day corrects it.
- Unchanged: the wording "N left · about N days", no estimate over 60 days, and a book with a Finish by date keeps its estimate too.

## Capabilities

### New Capabilities

### Modified Capabilities
- `reading-log`: how the estimate on Today is worked out and when it shows.

## Impact

- `js/logic.js` (`pace`, `estimatedFinish`; `ESTIMATE_MIN_READING_DAYS` is removed), unit tests, a check in `test/checks/130-home.js`, `js/changes.js`. Display only: saved data does not change.
