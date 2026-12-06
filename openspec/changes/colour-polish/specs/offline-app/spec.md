## RENAMED Requirements

- FROM: `### Requirement: Light-mode orange numbers and gold stars`
- TO: `### Requirement: Light-mode orange numbers, stars and today ring`

## MODIFIED Requirements

### Requirement: Light-mode orange numbers, stars and today ring
Light mode SHALL have one fill orange for buttons, bars, big numbers and the app icon. Small orange text SHALL use a darker orange (4.5:1). Stars SHALL be gold with that darker orange as outline (3:1). The today ring SHALL be indigo (3:1). The listening colour and small waiting text SHALL be indigo (4.5:1). Dark mode SHALL NOT change.

#### Scenario: Books count in light mode
- **GIVEN** light mode
- **WHEN** the reader opens the Books tab
- **THEN** the "books this year" number has exactly the colour of the Add book button, at least 3:1 on its background

#### Scenario: Stars in light mode
- **GIVEN** light mode and a rated book
- **WHEN** the reader sees its stars
- **THEN** the filled stars are bright gold with a burnt-orange outline and empty stars look as before

#### Scenario: Today ring in light mode
- **GIVEN** light mode and today not yet met
- **WHEN** the reader sees the 7-day dots or the calendar
- **THEN** today's ring is indigo, at least 3:1 on its background

#### Scenario: Listening in light mode
- **GIVEN** light mode and audiobook minutes this month
- **WHEN** the reader sees Reading vs listening
- **THEN** the listening part of the bar and its key are indigo

#### Scenario: App icon colour
- **WHEN** the app is added to the home screen
- **THEN** its icon background is the same orange as the Add book button in light mode

#### Scenario: Dark mode unchanged
- **GIVEN** dark mode
- **WHEN** the reader opens any screen
- **THEN** accent numbers, stars, the today ring and the listening colour have the colours they had before
