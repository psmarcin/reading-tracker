## ADDED Requirements

### Requirement: Saved message names another day
The message after saving from the log window SHALL name the day when it is not today: "for yesterday", else "for" and the date. For today it SHALL name no day.

#### Scenario: Saved for yesterday
- **WHEN** the reader saves 25 pages of Dune with Yesterday selected
- **THEN** the message says "Saved · +25 pages in Dune for yesterday"

#### Scenario: Saved for an older day
- **WHEN** the reader saves 25 pages of Dune for 17 December
- **THEN** the message says "Saved · +25 pages in Dune for 17 Dec"

## MODIFIED Requirements

### Requirement: In-progress books on the home screen
The Today screen (route `#/`) SHALL show a "Reading now" list under the streak card: one row per reading book, most recently logged first, each with cover, title, a progress bar with percent, the position (page of total, or time of total for audiobooks) and a status line for today. It SHALL also show the amount left, with an estimate when the book has recent reading. The estimate SHALL show from the first entry. It SHALL use the pace over the days from the day after the book's first entry or, until there are two later reading days, from the first entry's own day; at most the last 14 days, counting days without reading, and counting today only once it has an entry in that book. The status line of a book with a Finish by target SHALL read "Today X / Y" in pages, or minutes for audiobooks, followed by "by" and the date, where X is what was read today and Y is the daily amount needed; it SHALL show a check once X reaches Y, and "Target passed" when the date has passed. A book without a target SHALL show "logged today" with a check when it has an entry today and no status line otherwise. Tapping a row SHALL open the log window for that book.

#### Scenario: Two books in progress
- **GIVEN** two reading books, the second logged more recently
- **WHEN** the reader opens the app
- **THEN** the list shows the second book first

#### Scenario: Estimate shown
- **GIVEN** a book with 204 pages left and 25 pages a day of recent reading
- **THEN** its row shows "204 left · about 9 days"

#### Scenario: First log
- **GIVEN** a 400-page book whose only entry is today, at page 60
- **THEN** its row shows "340 left · about 6 days"

#### Scenario: Short second session
- **GIVEN** an audiobook of 767 minutes first logged yesterday at minute 60, and at minute 71 today
- **THEN** its row shows "11 h 36 min left · about 20 days"

#### Scenario: First log was a catch-up
- **GIVEN** a 400-page book first logged two days ago at page 300, at page 320 yesterday and at page 340 today
- **THEN** its row shows "60 left · about 3 days"

#### Scenario: Recently started book
- **GIVEN** a book first logged 3 days ago, with 60, 60 and 70 pages on the three days since, today included, and 150 pages left
- **THEN** its row shows "150 left · about 3 days"

#### Scenario: Estimate in the morning
- **GIVEN** the same book the next morning, with nothing logged yet that day
- **THEN** its row still shows "150 left · about 3 days"

#### Scenario: No recent reading
- **GIVEN** a book with no pages read in the last 14 days, or an estimate over 60 days
- **THEN** its row shows pages left without an estimate

#### Scenario: Target on the card
- **GIVEN** a reading book with 180 pages left at the start of today and a target 10 days ahead including today
- **THEN** its row also shows "18 pages a day to finish by" followed by the date, or the "Today X / Y" line that states it

#### Scenario: Deadline book, nothing read yet
- **GIVEN** a reading book with 180 pages left at the start of today and a target 10 days ahead including today
- **THEN** its row shows "Today 0 / 18 pages" followed by "by" and the date, without a check

#### Scenario: Deadline book, share read
- **GIVEN** the same book after the reader logs 18 pages today
- **THEN** its row shows "Today 18 / 18 pages" with a check

#### Scenario: Deadline audiobook
- **GIVEN** an audiobook with 300 minutes left at the start of today and a target 10 days ahead including today
- **THEN** its row shows "Today 0 / 30 min" followed by "by" and the date

#### Scenario: Book without a target
- **GIVEN** a reading book without a target and an entry today
- **THEN** its row shows "logged today" with a check
- **AND** a reading book without a target and no entry today shows no status line

#### Scenario: Opening a row
- **WHEN** the reader taps a row
- **THEN** the log window opens for that book

### Requirement: Date selection
The log window SHALL default to Yesterday before 12:00 local time and Today from 12:00 on; before 12:00 it SHALL default to Today when the book already has an entry for yesterday, also when the book is picked inside the window. A day the reader chose SHALL NOT be changed by this. The days are offered as Yesterday, Today and Other chips, where Other opens the native date picker; future dates SHALL NOT be selectable: picking one SHALL keep the day that was selected and say "Pick today or an earlier day." When the window is opened from a day bar, that day SHALL be preset.

#### Scenario: Morning open
- **WHEN** the reader opens the log window at 08:00
- **THEN** Yesterday is selected

#### Scenario: Morning open, yesterday already logged
- **GIVEN** a book with an entry for yesterday
- **WHEN** the reader opens its log window at 08:00
- **THEN** Today is selected

#### Scenario: Future date
- **GIVEN** the log window with Yesterday selected
- **WHEN** the reader picks tomorrow in the date picker
- **THEN** Yesterday stays selected and the window says "Pick today or an earlier day."

#### Scenario: Afternoon open
- **WHEN** the reader opens the log window at 15:00
- **THEN** Today is selected

#### Scenario: Older date
- **WHEN** the reader picks a date three days ago and saves a page
- **THEN** the entry is stored for that date

#### Scenario: Opened from a day bar
- **WHEN** the reader taps the bar for Monday 30 Nov
- **THEN** the window asks which book, then opens with Monday 30 Nov selected and saves for that date
