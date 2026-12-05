## ADDED Requirements

### Requirement: Shares below the goal never read 100 percent
A day's share of the goal shown as a percent (Today ring and dots, Goals daily card, Calendar and Log day panels) SHALL be rounded to a whole percent but SHALL read at most 99% until the day is met.

#### Scenario: Nearly met
- **GIVEN** a goal of 1000 pages and 996 pages read today
- **THEN** Today shows 99% and no goal-met mark
