# Spec Delta

## MODIFIED Requirements

### Requirement: Counting days
A calendar date SHALL count toward streaks when its daily goal is met (see daily-goal), summed across all books regardless of their status. Streaks SHALL be derived from entries and never stored.

#### Scenario: Any book keeps the day
- **GIVEN** a goal of 10 pages and 10 pages read in one book and none in another on a date
- **THEN** that date counts

#### Scenario: Zero-page entry
- **GIVEN** a date whose only entry repeats the previous page and has no minutes
- **THEN** that date does not count

#### Scenario: Below the goal
- **GIVEN** a goal of 10 pages or 10 minutes and a date with 5 pages in 5 minutes
- **THEN** that date does not count

### Requirement: Days read this year
The system SHALL count the calendar days of the current year whose goal was met. This count SHALL never reset within the year and SHALL be shown alongside the streak.

#### Scenario: After a broken streak
- **GIVEN** 287 goal-met days this year and a streak that just broke
- **THEN** the streak shows 0 and days read this year still shows 287
