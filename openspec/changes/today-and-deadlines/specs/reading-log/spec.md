## MODIFIED Requirements

### Requirement: In-progress books on the home screen
The Today screen (route `#/`) SHALL show a "Reading now" list under the streak card: one row per reading book, most recently logged first, each with cover, title, a progress bar with percent, the position (page of total, or time of total for audiobooks) and a status line for today. It SHALL also show an estimate and pages left when the book has recent reading. The status line of a book with a Finish by target SHALL read "Today X / Y" in pages, or minutes for audiobooks, followed by "by" and the date, where X is what was read today and Y is the daily amount needed; it SHALL show a check once X reaches Y, and "Target passed" when the date has passed. A book without a target SHALL show "logged today" with a check when it has an entry today and no status line otherwise. Tapping a row SHALL open the log window for that book.

#### Scenario: Two books in progress
- **GIVEN** two reading books, the second logged more recently
- **WHEN** the reader opens the app
- **THEN** the list shows the second book first

#### Scenario: Estimate shown
- **GIVEN** a book with 204 pages left and 25 pages a day of recent reading
- **THEN** its row shows "204 left · about 9 days"

#### Scenario: No recent reading
- **GIVEN** a book with no pages read in the last 14 days, fewer than 3 reading days in them, or an estimate over 60 days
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

### Requirement: Log sheet
Logging SHALL happen in a window for one book with, in order: the date, the position reached (Page, or Current position for audiobooks), Minutes, a full-width Save, and below it Finished as a quiet action ("Finished this book"). Tapping a book opens the window for that book; the central Log button asks which book first unless only one is in progress. The window SHALL show the pages read the typed position implies, and for a book with a Finish by target how much of that day's amount it adds up to. Save SHALL store the entry or, if the position is invalid, store nothing and show the reason. Save and Finished SHALL stay inside the window above the keyboard.

#### Scenario: Opened from a book
- **WHEN** the reader taps a book in Reading now
- **THEN** the log window opens for that book

#### Scenario: Opened from the Log button
- **GIVEN** three books in progress
- **WHEN** the reader taps the central Log button
- **THEN** a list of the three books appears, most recently logged first

#### Scenario: Choosing the book
- **GIVEN** that list
- **WHEN** the reader picks the second book
- **THEN** the log window opens for that book

#### Scenario: Live pages read
- **GIVEN** a book at page 458
- **WHEN** the reader types 482
- **THEN** the window shows +24 pages before the reader saves

#### Scenario: Steps
- **GIVEN** a book at page 458 and the default shortcuts
- **WHEN** the reader taps +25
- **THEN** the position shows 483 and +25 pages

#### Scenario: Two books at once
- **WHEN** the reader logs one book, then opens and logs a second
- **THEN** both entries are stored for the chosen day, each by its own Save

#### Scenario: One invalid row
- **GIVEN** a book with 662 pages
- **WHEN** the reader saves page 700
- **THEN** nothing is stored and the window shows the allowed range

#### Scenario: Finished is quiet
- **WHEN** the log window is open
- **THEN** Save is the full-width primary button and Finished sits below it as a text button, not beside it

#### Scenario: Deadline progress in the window
- **GIVEN** a book with a need of 18 pages today and nothing read today
- **WHEN** the reader types a position 10 pages ahead
- **THEN** the window shows "Today 10 / 18 pages" for that book before saving

### Requirement: Running timer on Home
The Today row of a book whose timer runs SHALL show that the timer is running.

#### Scenario: Card mark
- **GIVEN** a timer running on a book being read
- **WHEN** the reader views Today
- **THEN** that book's row shows the timer mark and the other rows do not
