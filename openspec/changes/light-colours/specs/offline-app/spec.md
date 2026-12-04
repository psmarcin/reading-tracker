## ADDED Requirements

### Requirement: Light-mode orange numbers and gold stars
In light mode, large display numbers in the accent orange (the Books tab count, the finish recap number) SHALL use a colour visually matching the accent fill and SHALL have a contrast of at least 3:1 against their background. Rating stars SHALL be filled gold with a thin darker gold outline that has a contrast of at least 3:1 against the page and card backgrounds. The ring marking today SHALL use that same gold outline colour. Text that uses the amber colour SHALL keep at least 4.5:1. Dark mode colours SHALL NOT change.

#### Scenario: Books count in light mode
- **GIVEN** light mode
- **WHEN** the reader opens the Books tab
- **THEN** the "books this year" number is the accent-big orange, within a few percent of the accent fill, at least 3:1 on its background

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
