# Spec Delta

## MODIFIED Requirements

### Requirement: Log current page per book and date
The system SHALL store one entry per book per calendar date holding the position reached that day (a page, or the minutes into an audiobook) and the minutes spent. Logging the same book again on the same date SHALL keep one entry with the latest position and the minutes added together; editing an entry SHALL set its position and minutes as entered. The reader enters only the position the reader reached, never the number of pages read.

#### Scenario: First entry of the day
- **GIVEN** a book with last logged page 300
- **WHEN** the reader saves page 324 for today
- **THEN** an entry for today with page 324 exists and the book shows 324 as current page

#### Scenario: Second save on the same date
- **GIVEN** an entry for today with page 324 and 20 minutes
- **WHEN** the reader saves page 340 with 15 minutes for today
- **THEN** the entry for today holds page 340 and 35 minutes and no second entry exists

#### Scenario: Editing an entry
- **GIVEN** entries of page 100 on Monday, 120 on Tuesday and 130 on Wednesday
- **WHEN** the reader edits Tuesday to page 115
- **THEN** Tuesday shows +15, Wednesday shows +15 and the current page stays 130
