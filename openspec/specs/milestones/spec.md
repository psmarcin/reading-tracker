# milestones Specification

## Purpose

Celebrates real reading achievements at the moment they happen, so steady reading feels noticed without adding pressure.

## Requirements

### Requirement: Milestones
The system SHALL recognise these milestones: a current streak of 7, 30, 100 or 365 days; every further 1,000 pages read in total; the 10th, 25th and 50th book finished in a calendar year. Milestones SHALL be derived from the data, never stored.

#### Scenario: Thresholds
- **GIVEN** a 30-day streak, 2,150 pages in total and 10 books finished this year
- **THEN** the reached milestones are streak 7 and 30, pages 1,000 and 2,000, and book 10

### Requirement: Celebrate when crossed
When a save or a finished book makes a milestone newly reached, the app SHALL show one celebration card for the biggest one crossed, with a short line and a Continue button. When the milestone comes with finishing a book, the card SHALL appear after the finish sheet closes. Nothing SHALL be shown when no milestone was crossed, and missed milestones SHALL never be mentioned.

#### Scenario: Seventh day
- **GIVEN** a 6-day streak ending yesterday
- **WHEN** the reader logs pages for today
- **THEN** a card says "7 days in a row"

#### Scenario: Backfill counts
- **GIVEN** reading on the 6 days before yesterday and nothing yesterday
- **WHEN** the reader logs yesterday
- **THEN** the 7-day card is shown

#### Scenario: No repeat
- **GIVEN** a 7-day streak already celebrated
- **WHEN** the reader logs more pages the same day
- **THEN** no card is shown

#### Scenario: Tenth book
- **GIVEN** 9 books finished this year
- **WHEN** the reader taps Done in the finish sheet for the 10th
- **THEN** after the sheet closes a card says "10 books this year"
