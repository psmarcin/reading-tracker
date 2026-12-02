# Spec Delta

## ADDED Requirements

### Requirement: Data upgrades in place
When the app finds data stored in the previous format, it SHALL upgrade it on load without losing any book or entry, and keep working offline.

#### Scenario: First open after the update
- **GIVEN** their existing books and entries in the previous format
- **WHEN** the reader opens the updated app
- **THEN** all books and entries are there and the stored data is in the new format
