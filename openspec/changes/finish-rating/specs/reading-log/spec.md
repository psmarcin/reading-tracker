## MODIFIED Requirements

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
