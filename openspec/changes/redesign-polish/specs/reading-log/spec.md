## ADDED Requirements

### Requirement: Deadline line in the log window
For a reading book with a Finish by target, the log window opened on today SHALL show "Today X / Y" in pages, or minutes for audiobooks: X is what has been read today including the typed position, Y the daily amount needed. While X is below Y it SHALL continue "to stay on track for" the date; once X reaches Y it SHALL show a check, use the done colour and read "on track for" the date. It SHALL NOT show after the target has passed or for another day than today.

#### Scenario: Below the need
- **GIVEN** a book with a need of 18 pages today and nothing read today
- **WHEN** the reader types a position 10 pages ahead
- **THEN** the line reads "Today 10 / 18 pages to stay on track for" the date, without a check

#### Scenario: Need reached
- **GIVEN** the same book
- **WHEN** the reader types a position 18 or more pages ahead
- **THEN** the line reads "Today 18 / 18 pages" with a check followed by "on track for" the date, in the done colour

#### Scenario: Already met before opening
- **GIVEN** a book whose need is 2 pages and 4 pages already logged today
- **WHEN** the reader opens the log window
- **THEN** the line reads "Today 4 / 2 pages" with a check and "on track for" the date

#### Scenario: Audiobook
- **GIVEN** an audiobook with a need of 30 minutes and 30 minutes of position logged today
- **THEN** the line reads "Today 30 / 30 min" with a check and "on track for" the date
