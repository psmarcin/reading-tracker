## MODIFIED Requirements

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
