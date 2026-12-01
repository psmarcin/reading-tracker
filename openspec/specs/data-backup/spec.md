# data-backup Specification

## Purpose

Lets the reader take all their data out of the app and put it back, so a lost or replaced phone does not lose their history.

## Requirements

### Requirement: Export all data
The reader SHALL be able to export all books and entries as a single JSON file saved or shared from the device.

#### Scenario: Export
- **WHEN** the reader taps Export
- **THEN** the reader receives a JSON file containing every book and entry

### Requirement: Import replaces all data
The reader SHALL be able to import a previously exported file. The system SHALL validate the file before changing anything, ask for confirmation, and then replace all existing data with the file's contents.

#### Scenario: Round trip
- **GIVEN** an export taken earlier
- **WHEN** the reader imports it on a fresh install and confirms
- **THEN** books, entries, shelf, stats and streak match the state at export time

#### Scenario: Invalid file
- **WHEN** the reader picks a file that is not a valid export
- **THEN** an error message is shown and existing data is unchanged

#### Scenario: Cancelled
- **WHEN** the reader picks a valid file and declines the confirmation
- **THEN** existing data is unchanged
