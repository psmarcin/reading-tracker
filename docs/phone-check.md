# Phone check

One pass on the iPhone after a deploy closes these. Open the app online, wait about 5 s, then close it and open it
twice so the new version is running. Tick each line; anything wrong becomes a new change.

## Feel (native-feel)
- [ ] Swipe down closes each sheet (log, entry edit, pause)
- [ ] Swipe from the left edge goes back on a book page and the Reading log
- [ ] Buttons dim while pressed
- [ ] Opening a book slides in, Back slides out
- [ ] Larger text size in iOS settings makes the app text larger
- [ ] Dark theme chosen in Settings starts dark on a light phone

## Log window (log-window)
- [ ] No screen jump when the log window opens
- [ ] Tapping the position opens the keyboard and Save stays reachable
- [ ] Other opens the native date picker
- [ ] The finish recap fills the screen
- [ ] Install to Home Screen and offline still work

## Book page (book-page-feedback, finish-credit-and-wording)
- [ ] Finish a book without logging the last pages: that day shows the rest and counts for the goal
- [ ] Finish an audiobook: the recap says Listened in h min
- [ ] Shelf → book → Back returns to the Shelf
- [ ] No Log a day on book pages
- [ ] Finished → Change → Save on an old read book counts the missing pages once

## Sync (encrypted-sync, quality-fixes, worker-rate-limit)
- [ ] Turn on sync, log a day, Settings shows Last synced
- [ ] Restore the sync key in a private Safari tab shows the same books
- [ ] Log, then lock the phone right away: Last synced updates on next open
- [ ] Follow-up, not on the phone: the Worker rate limit has not answered 429 in tests yet

## Covers (covers-idb)
- [ ] Existing cover photos still show after the update
- [ ] A new cover photo shows on the Shelf and book page, and after closing and opening the app
- [ ] Export, then import the file: photos come back
