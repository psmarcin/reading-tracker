# Spec Delta

## ADDED Requirements

### Requirement: Days read this year
The system SHALL count the calendar days of the current year that count toward streaks. This count SHALL never reset within the year and SHALL be shown alongside the streak.

#### Scenario: After a broken streak
- **GIVEN** 287 counting days this year and a streak that just broke
- **THEN** the streak shows 0 and days read this year still shows 287

### Requirement: Gentle wording for missed days
Missed days SHALL be shown in neutral colours, never as errors, and streak wording SHALL never be loss-framed. While the grace applies, the streak SHALL be described as still counting yesterday.

#### Scenario: Morning grace
- **GIVEN** yesterday not logged and the streak alive through the day before
- **THEN** the streak tile reads that yesterday still counts
