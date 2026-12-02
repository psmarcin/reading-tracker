# reading-log Specification

## Purpose

Lets the reader record the page reached in each book on a given day, and derives pages read per day from those records.

## Requirements

### Requirement: Log current page per book and date
The system SHALL store one entry per book per calendar date holding the position reached that day (a page, or the minutes into an audiobook) and the minutes spent. Logging the same book again on the same date SHALL keep one entry with the latest position and the minutes added together; editing an entry SHALL set its position and minutes as entered. The reader enters only the position the reader reached, never the number of pages read.

#### Scenario: First entry of the day
- **GIVEN** a book with last logged page 300
- **WHEN** the reader saves page 324 for today
- **THEN** an entry for today with page 324 exists and the book shows 324 as current page

#### Scenario: Second save on the same date
- **GIVEN** an entry for today with page 324 and 20 minutes
- **WHEN** the reader saves page 340 with 15 minutes for today
- **THEN** the entry for today holds page 340 and 35 minutes and no second entry exists

#### Scenario: Editing an entry
- **GIVEN** entries of page 100 on Monday, 120 on Tuesday and 130 on Wednesday
- **WHEN** the reader edits Tuesday to page 115
- **THEN** Tuesday shows +15, Wednesday shows +15 and the current page stays 130

### Requirement: Pages read are derived
Pages read for a book on a date SHALL equal that entry's page minus the page of the previous entry for that book by date, or minus the book's start page when no earlier entry exists.

#### Scenario: Delta from previous entry
- **GIVEN** entries of page 300 on Monday and page 324 on Tuesday
- **THEN** pages read on Tuesday are 24

#### Scenario: Delta from start page
- **GIVEN** a book added with current page 50 and a first entry of page 80
- **THEN** pages read on that date are 30

#### Scenario: Backfill between entries
- **GIVEN** entries of page 300 on Monday and page 340 on Wednesday
- **WHEN** the reader saves page 310 for Tuesday
- **THEN** pages read are 10 on Tuesday and 30 on Wednesday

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

### Requirement: Page validation
A saved page SHALL be a whole number that is at least the previous entry's page (or the start page), at most the next entry's page when one exists, and at most the book's total pages. An invalid save SHALL be rejected with a short message and SHALL NOT change stored data.

#### Scenario: Page goes backwards
- **GIVEN** a previous entry with page 300
- **WHEN** the reader saves page 290 for a later date
- **THEN** the save is rejected with a message and no entry is created

#### Scenario: Page beyond total
- **GIVEN** a book with 662 total pages
- **WHEN** the reader saves page 700
- **THEN** the save is rejected with a message

### Requirement: In-progress books on the home screen
The home screen SHALL list each book with status reading, most recently logged first, with its cover, title, percent, progress bar, pages left and, when the book has recent reading, an estimated number of days to finish. A book with a Finish by target SHALL also show the daily amount needed, or "Target passed". Tapping a book SHALL open the log sheet with that book focused.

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

#### Scenario: Target on the card
- **GIVEN** a reading book with 180 pages left and a target 10 days ahead including today
- **THEN** its card also shows "18 pages a day to finish by" followed by the date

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

### Requirement: Edit a logged day
On a book's page and in the Reading log, the reader SHALL be able to change an entry's position reached and minutes, or delete it. The new position SHALL pass the same validation as logging, against the entries before and after that day; a valid change SHALL be saved with Undo offered, an invalid one SHALL show the reason and change nothing.

#### Scenario: Correct a typo
- **GIVEN** entries of page 300 on Monday, 340 on Tuesday and 360 on Wednesday
- **WHEN** the reader changes Tuesday to 330
- **THEN** Tuesday shows +30 and Wednesday +30

#### Scenario: Invalid change
- **GIVEN** the same entries
- **WHEN** the reader changes Tuesday to 370
- **THEN** the row shows the allowed range and nothing changes

#### Scenario: Minutes from the log
- **WHEN** the reader changes Tuesday's minutes from 20 to 35 in the Reading log
- **THEN** Tuesday has 35 minutes and its goal share updates

### Requirement: Reading log screen
A Reading log screen SHALL list logged days newest first, 30 at a time with a way to show older days; each day shows its share of that day's goal (marked when met) and its entries with cover, title, pages or audiobook minutes read, and minutes spent. It SHALL be reachable from Stats and from the goal card on Home.

#### Scenario: Two books on one day
- **GIVEN** 6 pages of a paperback and 5 minutes of an audiobook today, goal 10 pages or 10 minutes
- **WHEN** the reader opens the Reading log
- **THEN** today shows 110%, met, with both entries

#### Scenario: From Home
- **WHEN** the reader taps the goal card
- **THEN** the Reading log opens

#### Scenario: Older days
- **GIVEN** 45 logged days
- **WHEN** the reader taps Show older
- **THEN** the remaining 15 days appear

#### Scenario: Delete from the log
- **WHEN** the reader deletes an entry in the Reading log and taps Undo
- **THEN** the entry is back

### Requirement: Reading timer
The log window SHALL offer "Start timer" for its book when no timer is running. A running timer SHALL be kept as its book and start time on the device, outside the reading data, so it keeps counting while the window is closed or the app is not open. Only one timer SHALL run at a time.

#### Scenario: Start
- **GIVEN** no timer is running
- **WHEN** the reader taps Start timer in the log window of a book
- **THEN** the window shows the timer running from 0:00

#### Scenario: Keeps counting while closed
- **GIVEN** a timer started at 20:00
- **WHEN** the reader closes the app and opens the log window of that book at 20:25
- **THEN** the window shows 25 minutes elapsed

#### Scenario: Timer on another book
- **GIVEN** a timer running on book A
- **WHEN** the reader opens the log window of book B
- **THEN** the window says the timer is running on book A and offers no Start

### Requirement: Timer fills Minutes
While the timer of the window's book runs and the reader has not typed in Minutes, the Minutes field SHALL show the elapsed whole minutes, at least 1, and follow the time. Saving SHALL use the Minutes field as before and SHALL stop the timer. Discard SHALL stop the timer without changing anything else.

#### Scenario: Save with the timer
- **GIVEN** a timer started 32 minutes ago on a book
- **WHEN** the reader opens its log window, types the page and saves
- **THEN** the entry has 32 minutes and no timer is running

#### Scenario: Typed minutes win
- **GIVEN** a running timer on the book
- **WHEN** the reader types 20 in Minutes and saves
- **THEN** the entry has 20 minutes and no timer is running

#### Scenario: Discard
- **GIVEN** a running timer
- **WHEN** the reader taps Discard
- **THEN** no timer is running and nothing is saved

### Requirement: Running timer on Home
The Home card of a book whose timer runs SHALL show that the timer is running.

#### Scenario: Card mark
- **GIVEN** a timer running on a book being read
- **WHEN** the reader views Home
- **THEN** that book's card shows the timer mark and the other cards do not
