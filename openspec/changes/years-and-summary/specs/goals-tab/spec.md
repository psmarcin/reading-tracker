## ADDED Requirements

### Requirement: Year stepper on the year page
The year page SHALL show a small stepper under its heading with the year, a previous and a next button, opening the neighbouring year page by replacing the current history entry so Back leaves in one step. Previous SHALL be disabled at the earliest year with a finished book or an entry (or when there is no data), next at the current year. The yearly goal and its Edit goal control SHALL show for the current year only. The reading panel and month covers SHALL follow the year shown.

#### Scenario: Browse earlier years
- **GIVEN** books finished this year and last year, and an entry two years ago
- **WHEN** the reader taps the previous button twice
- **THEN** the page shows the year two years ago, with previous disabled, no goal, and Back still leaves the year pages in one step

#### Scenario: Earlier year has no goal
- **GIVEN** a yearly goal of 12
- **WHEN** the reader opens last year
- **THEN** the page shows its books and reading figures without the goal or Edit goal
