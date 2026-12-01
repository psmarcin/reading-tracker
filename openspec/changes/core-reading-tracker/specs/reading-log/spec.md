# Spec Delta

## Purpose

Lets the reader record the page the reader reached in each book on a given day, and derives pages read per day from those records.

## ADDED Requirements

### Requirement: Log current page per book and date
The system SHALL store one entry per book per calendar date holding the page reached that day. Saving again for the same book and date SHALL overwrite the entry. The reader enters only the page the reader is on, never the number of pages read.

#### Scenario: First entry of the day
- **GIVEN** a book with last logged page 300
- **WHEN** the reader saves page 324 for today
- **THEN** an entry for today with page 324 exists and the book shows 324 as current page

#### Scenario: Second save on the same date
- **GIVEN** an entry for today with page 324
- **WHEN** the reader saves page 340 for today
- **THEN** the entry for today holds page 340 and no second entry exists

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
The log screen SHALL offer Yesterday, Today and an arbitrary past date via the native date picker; future dates SHALL NOT be selectable. The selection applies to whichever book is saved. Yesterday SHALL be preselected before 12:00 local time and Today from 12:00 on.

#### Scenario: Morning open
- **WHEN** the reader opens the app at 08:00
- **THEN** Yesterday is preselected

#### Scenario: Afternoon open
- **WHEN** the reader opens the app at 15:00
- **THEN** Today is preselected

#### Scenario: Older date
- **WHEN** the reader picks a date three days ago and saves a page
- **THEN** the entry is stored for that date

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

### Requirement: In-progress books on the log screen
The log screen SHALL show one card per book with status reading, most recently logged first, each with title, progress bar, current page of total, and a page input with save.

#### Scenario: Two books in progress
- **GIVEN** two reading books, the second logged more recently
- **WHEN** the reader opens the app
- **THEN** both cards are shown with the second book first
