# Spec Delta

## MODIFIED Requirements

### Requirement: Edit a logged day
On a book's page and in the Reading log, the reader SHALL be able to change an entry's position reached and minutes, or delete it. The new position SHALL pass the same validation as logging, against the entries before and after that day; a valid change SHALL be saved with Undo offered, an invalid one SHALL show the reason and change nothing.

#### Scenario: Correct a typo
- **GIVEN** entries of page 300 on Monday, 340 on Tuesday and 360 on Wednesday
- **WHEN** the reader changes Tuesday to 330
- **THEN** Tuesday shows +30 and Wednesday +30

#### Scenario: Invalid change
- **GIVEN** the same entries
- **WHEN** the reader changes Tuesday to 370
- **THEN** the row shows the allowed range and nothing changes

#### Scenario: Minutes from the log
- **WHEN** the reader changes Tuesday's minutes from 20 to 35 in the Reading log
- **THEN** Tuesday has 35 minutes and its goal share updates

## ADDED Requirements

### Requirement: Reading log screen
A Reading log screen SHALL list logged days newest first, 30 at a time with a way to show older days; each day shows its share of that day's goal (marked when met) and its entries with cover, title, pages or audiobook minutes read, and minutes spent. It SHALL be reachable from Stats and from the goal card on Home.

#### Scenario: Two books on one day
- **GIVEN** 6 pages of a paperback and 5 minutes of an audiobook today, goal 10 pages or 10 minutes
- **WHEN** the reader opens the Reading log
- **THEN** today shows 110%, met, with both entries

#### Scenario: From Home
- **WHEN** the reader taps the goal card
- **THEN** the Reading log opens

#### Scenario: Older days
- **GIVEN** 45 logged days
- **WHEN** the reader taps Show older
- **THEN** the remaining 15 days appear

#### Scenario: Delete from the log
- **WHEN** the reader deletes an entry in the Reading log and taps Undo
- **THEN** the entry is back
