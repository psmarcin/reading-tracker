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
The interface SHALL be in English and SHALL follow the system light or dark appearance.

#### Scenario: Dark mode
- **GIVEN** the phone is in dark mode
- **WHEN** the reader opens the app
- **THEN** the app renders with a dark theme
