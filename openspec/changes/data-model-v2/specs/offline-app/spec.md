# Spec Delta

## ADDED Requirements

### Requirement: Old data set aside
When stored data is not in the current format, the app SHALL start empty, keep the old data aside untouched, and say so once.

#### Scenario: First open after the update
- **GIVEN** books and entries stored in the previous format
- **WHEN** the reader opens the updated app
- **THEN** the app starts empty, says once that the old data was kept aside, and the old data is still in storage
