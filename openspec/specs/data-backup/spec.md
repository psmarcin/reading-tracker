# data-backup Specification

## Purpose

Lets the reader take all their data out of the app and put it back, so a lost or replaced phone does not lose their history.

## Requirements

### Requirement: Export all data
The reader SHALL be able to export all books, entries and settings (daily goal history, log shortcuts and theme) as a single JSON file saved or shared from the device. Cover photos SHALL be inside the file as data URLs on their books, as before covers moved to IndexedDB.

#### Scenario: Export
- **WHEN** the reader taps Export
- **THEN** the reader receives a JSON file containing every book, entry and setting

#### Scenario: Theme in export
- **GIVEN** the reader chose Dark
- **WHEN** the reader exports
- **THEN** the file records the theme as dark

#### Scenario: Covers in export
- **GIVEN** a book with a cover photo kept in IndexedDB
- **WHEN** the reader exports
- **THEN** the file holds that photo as a data URL on the book

### Requirement: Import replaces all data
The reader SHALL be able to import a previously exported file in the current format. The system SHALL validate the file before changing anything, ask for confirmation, and then replace all existing data with the file's contents. A file without a theme SHALL import and mean System. Cover photos in the file SHALL be moved to IndexedDB, so they show after the import.

#### Scenario: Round trip
- **GIVEN** an export taken earlier
- **WHEN** the reader imports it on a fresh install and confirms
- **THEN** books, entries, settings, shelf, stats and streak match the state at export time

#### Scenario: Invalid file
- **WHEN** the reader picks a file that is not a valid export
- **THEN** an error message is shown and existing data is unchanged

#### Scenario: Cancelled
- **WHEN** the reader picks a valid file and declines the confirmation
- **THEN** existing data is unchanged

#### Scenario: Old export
- **GIVEN** an export file from before this change
- **WHEN** the reader imports it
- **THEN** an error says it is not a Reading Tracker export and existing data is unchanged

#### Scenario: Export without a theme
- **GIVEN** a current-format export that has no theme
- **WHEN** the reader imports it and confirms
- **THEN** it imports and the theme is System

#### Scenario: Import with covers
- **GIVEN** an export whose books carry cover photos as data URLs
- **WHEN** the reader imports it and confirms
- **THEN** the photos show on the shelf and book pages and are stored in IndexedDB

### Requirement: Backup reminder
The home screen SHALL show a quiet one-line reminder with a "Back up now" button when the last export is more than 7 days old, or when no export was ever made and reading was logged on at least 7 days. It SHALL disappear once an export is made.

#### Scenario: Old backup
- **GIVEN** the last export was 8 days ago
- **WHEN** the reader opens the app
- **THEN** the home screen shows "Last backup 8 days ago" with Back up now

#### Scenario: Backup a week old
- **GIVEN** the last export was 7 days ago
- **THEN** no reminder is shown

#### Scenario: Never exported, first week
- **GIVEN** no export yet and reading logged on 3 days
- **THEN** no reminder is shown

#### Scenario: Never exported, after a week
- **GIVEN** no export yet and reading logged on 7 days
- **THEN** the home screen shows "No backup yet" with Back up now

#### Scenario: After exporting
- **WHEN** the reader taps Back up now and saves the file
- **THEN** the reminder disappears

### Requirement: Last backup on stats
The backup section, now in Settings, SHALL state when the last export was made, or that none was made.

#### Scenario: Shown on stats
- **GIVEN** the last export was today
- **THEN** the backup section in Settings says "Last backup today"

### Requirement: Backup wording follows sync
The Backup panel in Settings SHALL say that the data lives only on this phone when sync is off, and that sync keeps an encrypted copy off this phone and Export is a second copy when sync is on. While sync is paused, Settings SHALL say "Sync is paused" once.

#### Scenario: Sync off
- **GIVEN** sync is off
- **THEN** the Backup panel says the data lives only on this phone

#### Scenario: Sync on
- **GIVEN** sync is on
- **THEN** the Backup panel says sync keeps an encrypted copy off this phone and does not say the data lives only on it

#### Scenario: Sync paused
- **GIVEN** sync is paused
- **THEN** "Sync is paused" appears once in Settings
