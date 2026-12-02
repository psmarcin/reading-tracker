## ADDED Requirements

### Requirement: Undo deleting an entry
Deleting an entry from a book's log table SHALL show an Undo toast that brings the entry back, as in the Reading log.

#### Scenario: Undo a deleted day
- **WHEN** the reader deletes a day from a book's log and taps Undo
- **THEN** the entry is back and the totals are as before
