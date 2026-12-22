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

### Requirement: Undo after saving
After a successful save, the home screen SHALL show a short confirmation with Undo for at least 6 seconds. Undo SHALL restore all data to its state before that save, including a book finished by it.

#### Scenario: Undo a log
- **GIVEN** the reader saved page 482 for yesterday
- **WHEN** the reader taps Undo
- **THEN** the entry is gone and totals, bars and streak are as before

#### Scenario: Undo a finish
- **GIVEN** the reader finished a book with Done in the finish sheet
- **WHEN** the reader taps Undo
- **THEN** the book is back in progress without a finish date or rating

### Requirement: Log from anywhere
The navigation SHALL include a central Log button on every main screen that opens the log sheet.

#### Scenario: From the shelf
- **GIVEN** the reader is on the shelf
- **WHEN** the reader taps Log
- **THEN** the log sheet opens

### Requirement: Edit a logged day
On a book's page and in the Calendar's day panel, the reader SHALL be able to change an entry's position reached and minutes, or delete it. The new position SHALL pass the same validation as logging, against the entries before and after that day; a valid change SHALL be saved with Undo offered, an invalid one SHALL show the reason and change nothing.

#### Scenario: Correct a typo
- **GIVEN** entries of page 300 on Monday, 340 on Tuesday and 360 on Wednesday
- **WHEN** the reader changes Tuesday to 330
- **THEN** Tuesday shows +30 and Wednesday +30

#### Scenario: Invalid change
- **GIVEN** the same entries
- **WHEN** the reader changes Tuesday to 370
- **THEN** the row shows the allowed range and nothing changes

#### Scenario: Minutes from the log
- **WHEN** the reader changes Tuesday's minutes from 20 to 35 in the Calendar's day panel
- **THEN** Tuesday has 35 minutes and its goal share updates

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
The Today row of a book whose timer runs SHALL show that the timer is running.

#### Scenario: Card mark
- **GIVEN** a timer running on a book being read
- **WHEN** the reader views Today
- **THEN** that book's row shows the timer mark and the other rows do not

### Requirement: Minutes on an entry
The window SHALL have a Minutes field. For audiobooks it SHALL be prefilled with the change in position; for other books with the book's own pace once that pace is known (each book's first entry left out). The value SHALL stay editable and MAY be left empty.

#### Scenario: Audiobook prefill
- **GIVEN** an audiobook at 2 h 00 min
- **WHEN** the reader enters 2 h 25 min
- **THEN** Minutes shows 25

#### Scenario: Pace prefill
- **GIVEN** a book read at about 1.5 minutes per page over its recent entries
- **WHEN** the reader enters 20 pages more
- **THEN** Minutes shows 30, which the reader can change

#### Scenario: No pace yet
- **GIVEN** a book with only its first entry
- **THEN** Minutes starts empty

### Requirement: Audiobook position
For audiobooks the position SHALL be entered as hours and minutes, bounded by the book's total duration, and stored as minutes.

#### Scenario: Beyond the end
- **GIVEN** an audiobook of 16 h 10 min
- **WHEN** the reader enters 16 h 30 min
- **THEN** nothing is stored and the window shows the allowed range

### Requirement: Log shortcuts
The window SHALL offer two shortcuts taken from the settings, page steps for books and minute steps for audiobooks (default +10 / +25 pages and +15 / +30 min). A shortcut SHALL add to the position currently typed, or to the current position when nothing is typed.

#### Scenario: Adding to the typed value
- **GIVEN** a book at page 100 and 110 typed
- **WHEN** the reader taps +10
- **THEN** the position shows 120

#### Scenario: Audiobook shortcut
- **GIVEN** an audiobook at 5 h 12 min
- **WHEN** the reader taps +30 min
- **THEN** the position shows 5 h 42 min

### Requirement: Goal preview
Before saving, the window SHALL show what share of the selected day's goal this entry adds.

#### Scenario: Share of the goal
- **GIVEN** a goal of 10 pages or 10 minutes
- **WHEN** the reader enters 14 pages
- **THEN** the window says the entry adds 140% of the goal

### Requirement: Logging the same day again
When the book already has an entry on the selected date, the window SHALL say so, show that entry, and save as one entry: the new position replaces it and the minutes add up.

#### Scenario: Evening after morning
- **GIVEN** a morning entry today at page 120 with 15 minutes
- **WHEN** the reader logs page 140 with 20 minutes today
- **THEN** today has one entry at page 140 with 35 minutes

### Requirement: Still page behind the window
Opening, typing in and closing the log window SHALL NOT scroll or shift the page behind it.

#### Scenario: On the iPhone
- **GIVEN** the home screen scrolled to the top
- **WHEN** the reader opens the log window, types a page and closes it
- **THEN** the home screen has not moved

### Requirement: Deadline line in the log window
For a reading book with a Finish by target, the log window opened on today SHALL show "Today X / Y" in pages, or minutes for audiobooks: X is what has been read today including the typed position, Y the daily amount needed. While X is below Y it SHALL continue "to stay on track for" the date; once X reaches Y it SHALL show a check, use the done colour and read "on track for" the date. It SHALL NOT show after the target has passed or for another day than today.

#### Scenario: Below the need
- **GIVEN** a book with a need of 18 pages today and nothing read today
- **WHEN** the reader types a position 10 pages ahead
- **THEN** the line reads "Today 10 / 18 pages to stay on track for" the date, without a check

#### Scenario: Need reached
- **GIVEN** the same book
- **WHEN** the reader types a position 18 or more pages ahead
- **THEN** the line reads "Today 18 / 18 pages" with a check followed by "on track for" the date, in the done colour

#### Scenario: Already met before opening
- **GIVEN** a book whose need is 2 pages and 4 pages already logged today
- **WHEN** the reader opens the log window
- **THEN** the line reads "Today 4 / 2 pages" with a check and "on track for" the date

#### Scenario: Audiobook
- **GIVEN** an audiobook with a need of 30 minutes and 30 minutes of position logged today
- **THEN** the line reads "Today 30 / 30 min" with a check and "on track for" the date

### Requirement: Position steppers in the log window
The log window SHALL show a − and a + button around the position field (Page, or hours and minutes for audiobooks). One press SHALL move the position by one page, or one minute for audiobooks, from the typed value or else from where the day starts, within the start page to the total pages (0 to the length for audiobooks). The live lines SHALL update as when typing, and the +10 and +25 shortcuts SHALL remain.

#### Scenario: One page
- **GIVEN** a book on page 40 with nothing typed
- **WHEN** the reader presses +
- **THEN** the Page field reads 41 and the live line reads "+1 page" with its share of the goal

#### Scenario: Limits
- **GIVEN** a book of 300 pages with 300 typed
- **WHEN** the reader presses +
- **THEN** the Page field still reads 300

#### Scenario: Audiobook rolls over the hour
- **GIVEN** an audiobook position of 1 h 59 min
- **WHEN** the reader presses +
- **THEN** the position reads 2 h 0 min, and − brings it back to 1 h 59 min

### Requirement: Stepper holding and labels
Holding a stepper button SHALL repeat the step after a short delay until it is released. The buttons SHALL be at least 44px and labelled "One page less" and "One page more" ("One minute less" and "One minute more" for audiobooks).

#### Scenario: Holding
- **WHEN** the reader holds + for about a second
- **THEN** the position keeps rising until the button is released

#### Scenario: Labels
- **WHEN** the log window opens on a paper book
- **THEN** the buttons are named "One page less" and "One page more"

### Requirement: Log window opens without the keyboard
Opening the log window SHALL NOT focus a text field, so the phone keyboard stays down until the reader taps a field.

#### Scenario: Open the log window
- **WHEN** the reader taps a book on Today
- **THEN** the log window opens with the steppers and shortcuts visible and no keyboard

### Requirement: Log window links to the book
The log window header (cover, title and position line) SHALL be a link to that book's page. Following it SHALL close the log window and open the book page.

#### Scenario: Open the book from the log window
- **GIVEN** the log window is open for a book
- **WHEN** the reader taps its cover or title
- **THEN** the log window closes and the book page opens, and Back returns to the previous screen

### Requirement: One step per tap on touch screens
A single tap on a log window stepper SHALL change the position by exactly one page or minute, whatever order the device fires its pointer events in.

#### Scenario: Tap + on a phone
- **GIVEN** the log window shows page 100
- **WHEN** the reader taps + once
- **THEN** the page shows 101

### Requirement: Cleared minutes stay empty
Once the reader edits the Minutes field in the log window, including clearing it, the app SHALL NOT fill it with the estimate again while that window is open. An empty field SHALL save no minutes.

#### Scenario: Delete the estimate
- **GIVEN** the Minutes field shows the estimate 33
- **WHEN** the reader deletes both digits
- **THEN** the field stays empty

### Requirement: Audiobook log window has no minutes or timer
The log window for an audiobook SHALL show only the position, shortcuts and date; it SHALL NOT show a Minutes field or a timer. Saving SHALL store the entry with `minutes: null`, and the day's goal share SHALL come from the position change. Paper and e-book SHALL keep the Minutes field and the timer.

#### Scenario: Audiobook window
- **WHEN** the reader opens the log window on an audiobook
- **THEN** there is no Minutes field and no Start timer button

#### Scenario: Audiobook save
- **WHEN** the reader saves a new position on an audiobook
- **THEN** the entry has `minutes: null` and counts its position change in minutes toward the goal

#### Scenario: Paper keeps both
- **WHEN** the reader opens the log window on a paper book
- **THEN** the Minutes field and Start timer are shown

### Requirement: Minutes in the book page log
The log on the book page SHALL show the minutes spent for an entry in a Min column when they were entered, for paper and e-book. An audiobook's log SHALL NOT repeat them, since its Read column is minutes.

#### Scenario: Entered minutes
- **GIVEN** a paper book entry logged with 13 minutes
- **THEN** its row in the book page log shows 13 in the Min column

#### Scenario: No minutes
- **GIVEN** an entry logged without minutes
- **THEN** its Min cell is empty

### Requirement: Book at the end on Home
A reading book whose position equals its total SHALL show "At the end · tap to finish" on its Home row in place of the amount left and the estimate, and tapping that row SHALL open the finish sheet instead of the log window. The book SHALL stay reading until the reader taps Done on the finish sheet.

#### Scenario: Audiobook listened to the end
- **GIVEN** a reading audiobook of 5 h 39 min with an entry at 5 h 39 min
- **THEN** its Home row shows "At the end · tap to finish" and no "0 h 00 min left"

#### Scenario: Tap opens the finish sheet
- **WHEN** the reader taps that row
- **THEN** the finish sheet opens for that book

#### Scenario: Not finished yet
- **WHEN** the reader closes the finish sheet with Not finished yet
- **THEN** the book stays in Reading now with the same prompt

### Requirement: Audiobook times in the book page log
The log on an audiobook's book page SHALL title the position column "At", show each position as hours and minutes and the Read column in minutes. Tapping an audiobook row SHALL open the entry sheet with hours and minutes fields, as in the Calendar. Paper and e-book rows SHALL keep the page column and the inline editor.

#### Scenario: Audiobook log
- **GIVEN** an audiobook with entries at 316 and 339 minutes on consecutive days
- **THEN** the later row shows "5 h 39 min" under "At" and "+23 min" under Read

#### Scenario: Editing an audiobook row
- **WHEN** the reader taps that row
- **THEN** the entry sheet opens with 5 h and 39 min

### Requirement: Pause the reading timer
A running timer SHALL offer Pause between its clock and Discard. A paused timer SHALL stop its clock, say "Paused", offer Resume in place of Pause and keep Discard. Paused time SHALL NOT count: Resume SHALL continue from the paused value. A paused timer SHALL stay paused until Resume, Discard or Save, also across closing the app.

#### Scenario: Pause and resume
- **GIVEN** a timer that ran 10 minutes and was then paused for 30 minutes
- **WHEN** the reader taps Resume
- **THEN** the clock continues from 10:00

#### Scenario: Minutes while paused
- **GIVEN** a timer paused after 12 minutes
- **WHEN** the reader opens its log window
- **THEN** the clock shows 12:00, stopped, and Minutes shows 12

### Requirement: Paused timer elsewhere
Another book's log window SHALL say the timer is paused on its book, and the Today row of that book SHALL show "Timer paused" with its minutes.

#### Scenario: Paused on Today
- **GIVEN** a timer paused after 12 minutes
- **WHEN** the reader views Today
- **THEN** that book's row shows "Timer paused · 12 min"

#### Scenario: Paused timer on another book
- **GIVEN** a timer paused on book A
- **WHEN** the reader opens the log window of book B
- **THEN** the window says the timer is paused on book A and offers no Start

### Requirement: Saved message names another day
The message after saving from the log window SHALL name the day when it is not today: "for yesterday", else "for" and the date. For today it SHALL name no day.

#### Scenario: Saved for yesterday
- **WHEN** the reader saves 25 pages of Dune with Yesterday selected
- **THEN** the message says "Saved · +25 pages in Dune for yesterday"

#### Scenario: Saved for an older day
- **WHEN** the reader saves 25 pages of Dune for 17 December
- **THEN** the message says "Saved · +25 pages in Dune for 17 Dec"
