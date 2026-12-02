# Spec Delta

## MODIFIED Requirements

### Requirement: Export all data
The reader SHALL be able to export all books, entries and settings (daily goal history and log shortcuts) as a single JSON file saved or shared from the device.

#### Scenario: Export
- **WHEN** the reader taps Export
- **THEN** the reader receives a JSON file containing every book, entry and setting

### Requirement: Import replaces all data
The reader SHALL be able to import a previously exported file, from the current or the previous format. The system SHALL validate the file before changing anything, upgrade a previous-format file, ask for confirmation, and then replace all existing data with the file's contents.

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
- **WHEN** the reader imports it and confirms
- **THEN** every book and entry is there, books are paperbacks without an author, abandoned books are DNF, and the goal is the default
