## Why

A device linked before merges existed has no base copy. The app stores one on open only when nothing waits to upload, but opening can itself save (a cover photo moved to IndexedDB, a paused book back), so the base is skipped. The merge then runs without a base and every difference is a tie this device wins: a book finished on the other device comes back as reading, without its rating and finish date, while the other device's entries stay. A device linked before versions existed has a second path: it uploads its old copy over the server copy without looking.

## What Changes

- The base is stored right after the photos load, before that open's first save, so a save while opening no longer leaves the merge without one.
- A merge without a base (this device has not synced since before merges existed) gives a tie to the server copy for books and settings. Entries still keep the higher page, and records on only one side are kept.
- A device with neither a version nor a base merges before its first upload instead of replacing the server copy. New keys, the reader's upload after a reset, a merged copy and an empty server still upload directly. A server that sends no versions keeps working.
- Skipped: a device that had real unsent edits before merges existed, with no base, loses a tie on those edits to the server copy. That is rarer and less harmful than undoing the other device.

## Capabilities

### New Capabilities

### Modified Capabilities
- `data-sync`: the base is stored before the first save on open; without a base a tie goes to the server copy; no blind upload from a device that never merged.

## Impact

- `js/sync.js` (`seedBase`, `upload(blind)`), `js/app.js` (startup order), `js/logic.js` (`mergeBlobs` tie without base, unit test). New check `630-sync-base-on-load.js`. No data change, no Worker change. Books already reverted by such a merge are not repaired; they are finished again by hand.
