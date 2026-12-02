## Why

An iPhone home-screen app cannot save a file on its own: every backup is the reader tapping Export and choosing
"Save to Files". The reminder only appears after 30 days, so a lost or wiped phone can cost a month of reading
history. A weekly nudge keeps the loss to a week for two taps.

## What Changes

- The home-screen backup reminder appears once the last export is more than 7 days old (was 30).
- Its button reads "Back up now" instead of "Export".
- Unchanged: the first-week rule for a reader who never exported, the share sheet, the Settings backup section.

## Capabilities

### New Capabilities

### Modified Capabilities

- `data-backup`: the backup reminder threshold and button label.

## Impact

`logic.js` (`BACKUP_MAX_DAYS`), `home.js` (button label), `logic.test.js`, `test/smoke.html`. No data change.
