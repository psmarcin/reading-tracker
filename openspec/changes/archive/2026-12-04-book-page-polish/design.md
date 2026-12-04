## Decisions

- **Audiobook minutes.** The sheet renders neither the Minutes field nor the timer row for `format: 'audio'`; `commit` passes `minutes: null`. `entryProgress` and `countedOn` already use the position change when minutes are null, so goals and Today do not change. Saving replaces the day's entry with `editEntry(..., null)` for audiobooks, so minutes from an older entry cannot go stale against a new position.
- **Running timer on an audiobook.** Not offered any more. A timer already running for an audiobook (started before this change) is dropped when the log window opens on that book, so Today shows no timer mark for audio. `home.js` also ignores a running timer whose book is audio.
- **Header.** `.dhead` aligns items to the start; the h1 gets class `long` above 40 characters (~1.5rem). `overflow-wrap: anywhere` stays.
- **Cover photos.** One late rule `.cover.photo { padding: 0 }` placed after every per-place `.cover` padding rule (equal specificity, later wins). The image keeps width/height 100% and `object-fit: cover`. Generated covers keep their padding.
- **Log table.** A Min column shows `r.minutes` for paper and e-book, empty otherwise; audiobook rows keep Read in minutes and have no Min column.
