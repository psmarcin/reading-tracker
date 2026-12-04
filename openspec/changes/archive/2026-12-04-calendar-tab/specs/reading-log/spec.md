# Spec Delta

## MODIFIED Requirements

### Requirement: Edit a logged day
On a book's page and in the Calendar's day panel, the reader SHALL be able to change an entry's position reached and minutes, or delete it. The new position SHALL pass the same validation as logging, against the entries before and after that day; a valid change SHALL be saved with Undo offered, an invalid one SHALL show the reason and change nothing.

#### Scenario: Correct a typo
- **GIVEN** entries of page 300 on Monday, 340 on Tuesday and 360 on Wednesday
- **WHEN** the reader changes Tuesday to 330
- **THEN** Tuesday shows +30 and Wednesday +30

#### Scenario: Invalid change
- **GIVEN** the same entries
- **WHEN** the reader changes Tuesday to 370
- **THEN** the row shows the allowed range and nothing changes

#### Scenario: Minutes from the log
- **WHEN** the reader changes Tuesday's minutes from 20 to 35 in the Calendar's day panel
- **THEN** Tuesday has 35 minutes and its goal share updates

## REMOVED Requirements

### Requirement: Reading log screen
**Reason**: The Calendar replaces the list of logged days; its day panel shows each day's goal share and entries and any past day is one month step away.
**Migration**: See reading-calendar, Day panel. The Home goal card opens the Calendar.
