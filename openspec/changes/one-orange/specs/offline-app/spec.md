## MODIFIED Requirements

### Requirement: Light-mode orange numbers and gold stars
Light mode SHALL have one fill orange for buttons, bars and big numbers, at least 3:1 on page and card; small orange text SHALL use a darker orange with at least 4.5:1. Stars SHALL be gold with a darker gold outline of at least 3:1, also used for the today ring. Amber text SHALL keep 4.5:1. Dark mode colours SHALL NOT change.

#### Scenario: Books count in light mode
- **GIVEN** light mode
- **WHEN** the reader opens the Books tab
- **THEN** the "books this year" number has exactly the colour of the Add book button, at least 3:1 on its background

#### Scenario: Stars in light mode
- **GIVEN** light mode and a rated book
- **WHEN** the reader sees its stars
- **THEN** the filled stars are bright gold with a darker gold outline and empty stars look as before

#### Scenario: Today ring in light mode
- **GIVEN** light mode and today not yet met
- **WHEN** the reader sees the 7-day dots or the calendar
- **THEN** today's ring is the gold outline colour, at least 3:1 on its background

#### Scenario: Dark mode unchanged
- **GIVEN** dark mode
- **WHEN** the reader opens any screen
- **THEN** accent numbers, stars and the today ring have the colours they had before
