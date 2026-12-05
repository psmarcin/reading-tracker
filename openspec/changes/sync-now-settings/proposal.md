## Why

The desktop Sync now button sat at the top of Today, but syncing by hand is rare (the app syncs on open, on return and after saves). The reader asked to move it next to the sync settings.

## What Changes

- Sync now leaves Today and becomes a button in the Sync panel of Settings, beside Show sync key, for every device while sync is on (not while paused). It says "Syncing…" and is disabled while it runs, then the same toast as pull to refresh.
- Pull to refresh on Today stays for touch.
- Sync and refresh toasts show no Undo: the toast hid its Undo button with `hidden`, but the global button style overrode it.

## Capabilities

### New Capabilities

### Modified Capabilities
- `data-sync`: "Sync now on desktop" becomes "Sync now in Settings".

## Impact

- `js/home.js` (button removed), `js/settings.js` (button added), `js/ui.js` (`view.syncing` comment), `js/refresh.js` (comment), `style.css` (button styles removed; `#toast button[hidden]` hidden). Check `610-sync-merge.js` updated. No data change.
