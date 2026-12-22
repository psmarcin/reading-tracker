## MODIFIED Requirements

### Requirement: In-progress books on the home screen
The Today screen (route `#/`) SHALL show a "Reading now" list under the streak card: one row per reading book, most recently logged first, each with cover, title, a progress bar with percent, the position (page of total, or time of total for audiobooks) and a status line for today. It SHALL also show the amount left, with an estimate when the book has recent reading. The estimate SHALL show from the first entry. It SHALL use the pace over the days from the day after the book's first entry or, until there is a later reading day, from the first entry's own day; at most the last 14 days, counting days without reading, and counting today only once it has an entry in that book. The status line of a book with a Finish by target SHALL read "Today X / Y" in pages, or minutes for audiobooks, followed by "by" and the date, where X is what was read today and Y is the daily amount needed; it SHALL show a check once X reaches Y, and "Target passed" when the date has passed. A book without a target SHALL show "logged today" with a check when it has an entry today and no status line otherwise. Tapping a row SHALL open the log window for that book.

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

#### Scenario: First log was a catch-up
- **GIVEN** a 400-page book first logged yesterday at page 300, and at page 320 today
- **THEN** its row shows "80 left · about 4 days"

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
