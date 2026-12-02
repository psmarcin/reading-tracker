# offline-app Specification

## Purpose

Makes the tracker behave like an app on their iPhone: installed on the home screen, usable without a connection, with data kept on the device.

## Requirements

### Requirement: Installable on iPhone
The app SHALL be installable from iOS Safari to the home screen and SHALL then open full screen without browser chrome, with its own name and icon.

#### Scenario: Add to Home Screen
- **WHEN** the reader uses Safari's Add to Home Screen on the app URL and opens the icon
- **THEN** the app opens standalone with its name and icon

### Requirement: Works offline
After the first successful load, the app SHALL open and be fully usable without a network connection. A newly deployed version SHALL reach the device without manual steps beyond reopening the app while online.

#### Scenario: Airplane mode
- **GIVEN** the app was opened once online
- **WHEN** the reader opens it in airplane mode and saves a page
- **THEN** the app loads and the entry is saved

#### Scenario: Update arrives
- **GIVEN** a new version was deployed
- **WHEN** the reader opens the app online, closes it and opens it again
- **THEN** the new version is running

### Requirement: Data stays on the device
All books and entries SHALL be stored on the device only and SHALL persist across app restarts and app updates. The app SHALL NOT send reading data to any server.

#### Scenario: Restart
- **GIVEN** saved books and entries
- **WHEN** the reader closes and reopens the app
- **THEN** all books and entries are still there

#### Scenario: Update keeps data
- **GIVEN** saved books and entries
- **WHEN** a new version of the app loads
- **THEN** all books and entries are still there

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

### Requirement: Update prompt
When a new version of the app has finished downloading while it is open, the app SHALL show "New version ready" with a Reload button above the content, without covering it. Reloading SHALL start the new version; ignoring it SHALL leave the current version running until the next cold start. No prompt SHALL appear when nothing changed.

#### Scenario: After a deploy
- **GIVEN** a new version was deployed
- **WHEN** the reader opens the app online
- **THEN** the prompt appears above the 7-day card and Reload starts the new version

#### Scenario: Nothing deployed
- **WHEN** the reader opens the app and no file changed
- **THEN** no prompt appears

### Requirement: Old data set aside
When stored data is not in the current format, the app SHALL start empty, keep the old data aside untouched, and say so once.

#### Scenario: First open after the update
- **GIVEN** books and entries stored in the previous format
- **WHEN** the reader opens the updated app
- **THEN** the app starts empty, says once that the old data was kept aside, and the old data is still in storage
