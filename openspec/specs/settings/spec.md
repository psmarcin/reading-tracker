# settings Specification

## Purpose

Lets the reader adjust the daily goal and log shortcuts, and keeps backup in one predictable place.

## Requirements

### Requirement: Daily goal setting
Settings SHALL let the reader change the page goal and the minute goal, each a whole number of at least 1. A change SHALL apply from today; earlier days keep their goal.

#### Scenario: Raise the goal
- **GIVEN** a goal of 10 pages and yesterday met with 12 pages
- **WHEN** the reader sets 20 pages today
- **THEN** today needs 20 pages and yesterday stays met

### Requirement: Log shortcut setting
Settings SHALL let the reader set the two log shortcuts for books (pages) and for audiobooks (minutes), each a whole number of at least 1.

#### Scenario: Change a shortcut
- **WHEN** the reader changes the book shortcuts to 5 and 20
- **THEN** the log window offers +5 and +20

### Requirement: Backup in settings
Settings SHALL hold Export, Import and the date of the last backup.

#### Scenario: Export from settings
- **WHEN** the reader taps Export in Settings
- **THEN** the reader receives the JSON file and the last backup shows today
