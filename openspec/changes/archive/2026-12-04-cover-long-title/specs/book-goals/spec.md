## ADDED Requirements

### Requirement: Covers fit their month slots
Every cover in the month slots SHALL stay inside its slot, whatever the length of the book title, so neighbouring slots are never covered.

#### Scenario: Long title without a photo
- **GIVEN** a book finished this month with a long title and no cover photo
- **WHEN** the reader opens Goals
- **THEN** its slot cover has the same size as the empty slots next to it
