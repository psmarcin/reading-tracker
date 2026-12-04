## ADDED Requirements

### Requirement: Delete all data
Settings SHALL end with a "Danger zone" section holding a full-width "Delete all data" button. Tapping it SHALL ask for confirmation. On confirmation the app SHALL replace the data with the empty version 2 data of a first start, delete every cover photo, turn sync off without uploading and without touching the server copy, remove the last backup date and the reading timer, drop any pending undo, then open Today with the welcome state and the message "All data deleted". There SHALL be no undo.

#### Scenario: Cancel
- **WHEN** the reader taps Delete all data and cancels the confirmation
- **THEN** books, entries, photos, goals and sync stay as they were

#### Scenario: Confirm
- **GIVEN** books, entries, a cover photo and sync turned on
- **WHEN** the reader taps Delete all data and confirms
- **THEN** the app has no books, entries or photos, sync is off, nothing is uploaded, and Today shows "Start with one book" with the toast "All data deleted" without an Undo button

#### Scenario: Still empty after reload
- **WHEN** the reader reloads the app after deleting all data
- **THEN** the app is still empty and the backup reminder behaves as on a first start
