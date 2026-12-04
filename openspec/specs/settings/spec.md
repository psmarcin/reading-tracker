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

### Requirement: Settings is opened from Goals
Settings SHALL NOT be a tab. It SHALL open from the Goals tab and keep the daily goal, theme, log shortcuts, backup and sync. It SHALL NOT offer book goals.

#### Scenario: No book goal fields
- **WHEN** the reader opens Settings
- **THEN** there is no "Books per month" or "Books per year" field

#### Scenario: Reach it from Goals
- **WHEN** the reader taps the gear on the Goals tab
- **THEN** Settings opens with the daily goal first
