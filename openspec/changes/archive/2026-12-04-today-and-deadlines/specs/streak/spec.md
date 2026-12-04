## ADDED Requirements

### Requirement: Amount that keeps the streak
The Today screen SHALL show under the streak what the reader still needs to read today, derived from today's share of the goal: the remaining share of the goal in minutes and in pages, rounded up. When today's goal is met it SHALL say so instead. The unit SHALL be minutes when every reading book is an audiobook, pages when none is, and both when the formats are mixed. The wording SHALL follow the streak: "keeps your streak" when the run reaches yesterday, "makes today count" when the run ends the day before yesterday (the late-logging grace, with the nudge to log yesterday still shown), "starts a streak" when the streak is 0. Nothing is stored for this.

#### Scenario: Part of the goal read
- **GIVEN** a goal of 10 pages or 10 minutes, a streak of 5 ending yesterday and 7 minutes of an audiobook today
- **THEN** it reads "3 min keeps your streak"

#### Scenario: Goal met
- **GIVEN** the same streak and 12 minutes today
- **THEN** it reads that today's goal is done and shows no amount

#### Scenario: Mixed formats
- **GIVEN** a paper book and an audiobook in progress, the same goal and nothing read today
- **THEN** it reads "10 pages or 10 min keeps your streak"

#### Scenario: Grace
- **GIVEN** a streak ending the day before yesterday and nothing logged for yesterday or today
- **THEN** it reads "10 pages makes today count" for a paper book, and the nudge to log yesterday is still shown

#### Scenario: No streak
- **GIVEN** no counting day in the last two days
- **THEN** it reads "10 pages starts a streak" for a paper book
