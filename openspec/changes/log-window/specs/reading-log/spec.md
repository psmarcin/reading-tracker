# Spec Delta

## MODIFIED Requirements

### Requirement: Date selection
The log window SHALL default to Yesterday before 12:00 local time and Today from 12:00 on, offered as Yesterday, Today and Other chips, where Other opens the native date picker; future dates SHALL NOT be selectable. When the window is opened from a day bar, that day SHALL be preset.

#### Scenario: Morning open
- **WHEN** the reader opens the log window at 08:00
- **THEN** Yesterday is selected

#### Scenario: Afternoon open
- **WHEN** the reader opens the log window at 15:00
- **THEN** Today is selected

#### Scenario: Older date
- **WHEN** the reader picks a date three days ago and saves a page
- **THEN** the entry is stored for that date

#### Scenario: Opened from a day bar
- **WHEN** the reader taps the bar for Monday 30 Nov
- **THEN** the window asks which book, then opens with Monday 30 Nov selected and saves for that date

### Requirement: Log sheet
Logging SHALL happen in a window for one book with, in order: the date, the position reached (Page, or Current position for audiobooks), Minutes, Save, and a clearly visible Finished. Tapping a book opens the window for that book; the central Log button asks which book first unless only one is in progress. The window SHALL show the pages read the typed position implies. Save SHALL store the entry or, if the position is invalid, store nothing and show the reason.

#### Scenario: Opened from a book
- **WHEN** the reader taps a book in Currently Reading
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

## ADDED Requirements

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

#### Scenario: On their iPhone
- **GIVEN** the home screen scrolled to the top
- **WHEN** the reader opens the log window, types a page and closes it
- **THEN** the home screen has not moved
