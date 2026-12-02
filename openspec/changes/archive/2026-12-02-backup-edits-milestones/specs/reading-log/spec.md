# Spec Delta

## ADDED Requirements

### Requirement: Edit a logged day
On a book's page, tapping a log row SHALL let the reader change that day's page. The new page SHALL pass the same validation as logging, against the entries before and after that day; a valid change SHALL be saved with Undo offered, an invalid one SHALL show the reason and change nothing.

#### Scenario: Correct a typo
- **GIVEN** entries of page 300 on Monday, 340 on Tuesday and 360 on Wednesday
- **WHEN** the reader changes Tuesday to 330
- **THEN** Tuesday shows +30 and Wednesday +30

#### Scenario: Invalid change
- **GIVEN** the same entries
- **WHEN** the reader changes Tuesday to 370
- **THEN** the row shows the allowed range and nothing changes
