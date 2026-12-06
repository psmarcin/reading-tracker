## ADDED Requirements

### Requirement: Chosen today has no extra ring
In the Calendar, the chosen day SHALL show a dark ring, except today: chosen today SHALL show only its today ring.

#### Scenario: Today chosen
- **WHEN** the reader opens the Calendar on the current month
- **THEN** today has its today ring and no dark ring

#### Scenario: Another day chosen
- **WHEN** the reader taps an earlier day
- **THEN** that day has the dark ring
