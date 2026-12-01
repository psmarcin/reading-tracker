# Spec Delta

## MODIFIED Requirements

### Requirement: Date selection
The log sheet SHALL default to Yesterday before 12:00 local time and Today from 12:00 on, offered as Yesterday, Today and Other chips, where Other opens the native date picker; future dates SHALL NOT be selectable. When the sheet is opened from a day bar, that day SHALL be preset and named as the sheet title.

#### Scenario: Morning open
- **WHEN** the reader opens the log sheet at 08:00
- **THEN** Yesterday is selected

#### Scenario: Afternoon open
- **WHEN** the reader opens the log sheet at 15:00
- **THEN** Today is selected

#### Scenario: Older date
- **WHEN** the reader picks a date three days ago and saves a page
- **THEN** the entry is stored for that date

#### Scenario: Opened from a day bar
- **WHEN** the reader taps the bar for Monday 30 Nov
- **THEN** the sheet opens titled "Monday, 30 Nov" and saves for that date

### Requirement: In-progress books on the home screen
The home screen SHALL list each book with status reading, most recently logged first, with its cover, title, percent, progress bar, pages left and, when the book has recent reading, an estimated number of days to finish. Tapping a book SHALL open the log sheet with that book focused.

#### Scenario: Two books in progress
- **GIVEN** two reading books, the second logged more recently
- **WHEN** the reader opens the app
- **THEN** both books are listed with the second book first

#### Scenario: Estimate shown
- **GIVEN** a book with 204 pages left and 25 pages a day of recent reading
- **THEN** it shows "204 left · done in about 9 days"

#### Scenario: No recent reading
- **GIVEN** a book with no pages read in the last 14 days, fewer than 3 reading days in them, or an estimate over 60 days
- **THEN** it shows pages left without an estimate

### Requirement: Log sheet
Logging SHALL happen in one sheet listing every book in progress for one chosen day, each prefilled with its current page for that day. The focused book SHALL offer −1, +1, +10 and +25 steps and a typeable page; every row SHALL show the pages read its value implies, or "no change". Save SHALL store every changed book; if any changed row is invalid, nothing SHALL be saved and that row SHALL show the reason.

#### Scenario: Opened from a book
- **WHEN** the reader taps a book on the home screen
- **THEN** the sheet opens with that book focused

#### Scenario: Opened from the Log button
- **WHEN** the reader taps the central Log button
- **THEN** the sheet opens with the most recently logged book focused

#### Scenario: Choosing the book
- **GIVEN** two books in progress and the sheet open with the first focused
- **WHEN** the reader taps the second book's row
- **THEN** the second book becomes focused and keeps any value typed in the first

#### Scenario: Live pages read
- **GIVEN** a book at page 458
- **WHEN** the reader types 482
- **THEN** the row shows +24 pages before the reader saves

#### Scenario: Steps
- **GIVEN** a focused book at page 458
- **WHEN** the reader taps +25 then −1
- **THEN** the row shows 482 and +24 pages

#### Scenario: Two books at once
- **WHEN** the reader changes two books and saves
- **THEN** both entries are stored for the chosen day and unchanged books get no entry

#### Scenario: One invalid row
- **GIVEN** one changed row above its total pages
- **WHEN** the reader saves
- **THEN** no entry is stored and that row shows the reason

## ADDED Requirements

### Requirement: Undo after saving
After a successful save, the home screen SHALL show a short confirmation with Undo for at least 6 seconds. Undo SHALL restore all data to its state before that save, including a book finished by it.

#### Scenario: Undo a log
- **GIVEN** the reader saved page 482 for yesterday
- **WHEN** the reader taps Undo
- **THEN** the entry is gone and totals, bars and streak are as before

#### Scenario: Undo a finish
- **GIVEN** the reader finished a book from the recap
- **WHEN** the reader taps Undo
- **THEN** the book is back in progress without a finish date or rating

### Requirement: Log from anywhere
The navigation SHALL include a central Log button on every main screen that opens the log sheet.

#### Scenario: From the shelf
- **GIVEN** the reader is on the shelf
- **WHEN** the reader taps Log
- **THEN** the log sheet opens
