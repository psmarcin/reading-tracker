## MODIFIED Requirements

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
