# Spec Delta

## MODIFIED Requirements

### Requirement: Days read this year
The system SHALL count the calendar days of the current year whose goal was met. This count SHALL never reset within the year and SHALL be shown on the Calendar's Goal view.

#### Scenario: After a broken streak
- **GIVEN** 287 goal-met days this year and a streak that just broke
- **THEN** the streak shows 0 and days read this year still shows 287
