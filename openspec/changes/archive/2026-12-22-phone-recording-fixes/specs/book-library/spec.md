## ADDED Requirements

### Requirement: Progress line on the book page
The page of a reading, paused or DNF book SHALL show its position as "At", the position, the total and the percent, in pages or, for audiobooks, hours and minutes. The status SHALL be shown by the badge, not repeated in this line.

#### Scenario: DNF audiobook
- **GIVEN** a DNF audiobook of 767 minutes stopped at minute 76
- **THEN** its page says "At 1 h 16 min of 12 h 47 min (10%)"

#### Scenario: Paper book being read
- **GIVEN** a 199-page book at page 116
- **THEN** its page says "At page 116 of 199 (58%)"
