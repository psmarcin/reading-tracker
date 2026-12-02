# Spec Delta

## ADDED Requirements

### Requirement: Update prompt
When a new version of the app has finished downloading while it is open, the app SHALL show "New version ready" with a Reload button above the content, without covering it. Reloading SHALL start the new version; ignoring it SHALL leave the current version running until the next cold start. No prompt SHALL appear when nothing changed.

#### Scenario: After a deploy
- **GIVEN** a new version was deployed
- **WHEN** the reader opens the app online
- **THEN** the prompt appears above the 7-day card and Reload starts the new version

#### Scenario: Nothing deployed
- **WHEN** the reader opens the app and no file changed
- **THEN** no prompt appears

## MODIFIED Requirements

### Requirement: English, light and dark
The interface SHALL be in English and SHALL follow the system light or dark appearance using the Pulse palette in both, with body text and labels at a contrast of at least 4.5:1 against their background.

#### Scenario: Dark mode
- **GIVEN** the phone is in dark mode
- **WHEN** the reader opens the app
- **THEN** the app renders on a dark navy ground with coral accents

#### Scenario: Light mode
- **GIVEN** the phone is in light mode
- **WHEN** the reader opens the app
- **THEN** the app renders on a white ground with coral accents
