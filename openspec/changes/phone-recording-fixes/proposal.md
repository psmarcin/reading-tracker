## Why

A screen recording from the reader's iPhone (version 2026.12.22.2) showed one fault in the new estimate and several rough edges in logging, the Calendar, Settings and What's new.

## What Changes

Main:
1. **Estimate no longer vanishes after a short session.** A book with 60 minutes on its first day and 11 on the second lost its estimate, because one later reading day replaced the first log. The first log now stays in until there are two later reading days: "about 20 days" instead of nothing. Cost: a catch-up first log is wrong for one more reading day.
2. **The log window starts on Today in the morning when yesterday is already logged for that book.** It still starts on Yesterday before 12:00 otherwise. The same check runs when the book is picked inside the window; a day the reader chose is never changed.
3. **The saved message names the day when it is not today:** "Saved · +25 pages in Dune for yesterday", or "for 17 Dec".
4. **Editing an entry from the Calendar, the Reading log or an audiobook's book page opens without the keyboard,** like the log window.

Minor:
5. A future date picked under Other keeps the selected day and says "Pick today or an earlier day." (today it silently switches to Today).
6. The badge setting becomes a native switch. The unticked checkbox is a black square in dark.
7. What's new shows one heading per day when several versions came out that day.
8. Goal calendar: no thin lines inside the streak band.
9. A book's progress line always starts with "At" ("At 1 h 16 min of 12 h 47 min (10%)"), so it fits on one line and an audiobook no longer says "On 4 h 26 min". (Already in the working tree.)

## Capabilities

### New Capabilities

### Modified Capabilities
- `reading-log`: estimate, default day, future dates, saved message.
- `reading-calendar`: entry sheet without keyboard, unbroken band.
- `settings`: badge switch.
- `whats-new`: one heading per day.
- `book-library`: progress line on the book page.

## Impact

- `js/logic.js` (`pace`, `preselectDate`), `js/sheet.js`, `js/calendar.js`, `js/settings.js`, `js/news.js`, `js/detail.js`, `style.css`, `js/changes.js`, unit tests and browser checks. Saved data does not change.
- To confirm on the phone, not provable in the desktop checks: the look of the switch (6), the band lines (8, seen only on the phone; the cause is assumed to be rounding between neighbouring translucent cells) and the keyboard staying down (4).
