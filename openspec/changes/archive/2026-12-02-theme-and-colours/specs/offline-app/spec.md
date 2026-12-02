## MODIFIED Requirements

### Requirement: English, light and dark
The interface SHALL be in English and SHALL follow the system light or dark appearance, unless the reader chose a theme in Settings, using the Pulse palette in both. Body text and labels SHALL have a contrast of at least 4.5:1 against their background.

#### Scenario: Dark mode
- **GIVEN** the phone is in dark mode
- **WHEN** the reader opens the app
- **THEN** the app renders on a dark navy ground with coral accents

#### Scenario: Light mode
- **GIVEN** the phone is in light mode
- **WHEN** the reader opens the app
- **THEN** the app renders on a white ground with coral accents

## ADDED Requirements

### Requirement: Light-mode orange
In light mode, filled orange surfaces (buttons, the + button, selected pills) SHALL be a bright orange with dark text on it, and orange used as text on a light background SHALL be a darker orange. Both text pairs SHALL have a contrast of at least 4.5:1. Dark mode SHALL keep its coral.

#### Scenario: Light orange
- **GIVEN** the app is in light mode
- **THEN** the + button and filled buttons are bright orange with dark text readable at 4.5:1 or more, and orange text on the page is a darker orange readable at 4.5:1 or more

### Requirement: Theme setting
Settings SHALL offer a Theme choice of System, Light or Dark, with System as the default. The choice SHALL apply immediately, SHALL be kept across restarts, and SHALL also set the colour of the browser bar. System SHALL follow the phone's appearance.

#### Scenario: Choose a theme
- **WHEN** the reader chooses Dark in Settings while the phone is in light mode
- **THEN** the app turns dark at once and Dark shows as selected

#### Scenario: Forced light
- **GIVEN** the phone is in dark mode and the reader chose Light
- **THEN** the app renders in light colours

#### Scenario: System follows the phone
- **GIVEN** the reader chose System
- **THEN** the app follows the phone's light or dark appearance

#### Scenario: Theme survives restart
- **GIVEN** the reader chose Dark
- **WHEN** the app is closed and opened again
- **THEN** it opens dark with Dark selected
