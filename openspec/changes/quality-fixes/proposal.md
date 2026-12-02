## Why

A full code review (2026-12-02) found sync failure modes that can stop uploads or overwrite the good server copy, a
destructive one-tap delete, an unescaped id in markup, a contrast miss and an inconsistent Back.

## What Changes

- Sync: uploads time out after 30 s so a hung request cannot block later ones; a pending change uploads at once when
  the app goes to the background; after the local data was reset (unreadable blob set aside) sync pauses instead of
  uploading the empty data over the server copy, and Settings says so with Restore from sync and Resume.
- Deleting an entry from a book's log table offers Undo, like the Reading log.
- Ids and dates written into HTML attributes are escaped.
- Dark-mode toast Undo link reaches 4.5:1.
- Reading log Back uses the same in-app history check as the book page.

Not changed: date validation on load (tightening it could set existing data aside), Worker rate limiting (accepted in
encrypted-sync; revisit on abuse).

## Capabilities

### New Capabilities

### Modified Capabilities

- `data-sync`: upload timeout, background flush, pause after a reset.
- `book-library`: Undo after deleting an entry.
- `offline-app`: toast contrast in dark mode.

## Impact

`js/sync.js`, `js/store.js`, `js/settings.js`, `js/app.js`, `js/log.js`, render modules that build attributes,
`style.css`, tests.
