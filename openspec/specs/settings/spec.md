# settings Specification

## Purpose

Lets the reader adjust the daily goal and log shortcuts, and keeps backup in one predictable place.

## Requirements

### Requirement: Daily goal setting
Settings SHALL let the reader change the page goal and the minute goal, each a whole number of at least 1. A change SHALL apply from today; earlier days keep their goal.

#### Scenario: Raise the goal
- **GIVEN** a goal of 10 pages and yesterday met with 12 pages
- **WHEN** the reader sets 20 pages today
- **THEN** today needs 20 pages and yesterday stays met

### Requirement: Log shortcut setting
Settings SHALL let the reader set the two log shortcuts for books (pages) and for audiobooks (minutes), each a whole number of at least 1.

#### Scenario: Change a shortcut
- **WHEN** the reader changes the book shortcuts to 5 and 20
- **THEN** the log window offers +5 and +20

### Requirement: Backup in settings
Settings SHALL hold Export, Import and the date of the last backup.

#### Scenario: Export from settings
- **WHEN** the reader taps Export in Settings
- **THEN** the reader receives the JSON file and the last backup shows today

### Requirement: Settings is opened from Goals
Settings SHALL NOT be a tab. It SHALL open from the Goals tab and keep the daily goal, theme, log shortcuts, backup and sync. It SHALL NOT offer book goals.

#### Scenario: No book goal fields
- **WHEN** the reader opens Settings
- **THEN** there is no "Books per month" or "Books per year" field

#### Scenario: Reach it from Goals
- **WHEN** the reader taps the gear on the Goals tab
- **THEN** Settings opens with the daily goal first

### Requirement: Delete all data
Settings SHALL end with a "Danger zone" section holding a full-width "Delete all data" button. Tapping it SHALL ask for confirmation. On confirmation the app SHALL replace the data with the empty version 2 data of a first start, delete every cover photo, turn sync off without uploading and without touching the server copy, remove the last backup date and the reading timer, drop any pending undo, then open Today with the welcome state and the message "All data deleted". There SHALL be no undo.

#### Scenario: Cancel
- **WHEN** the reader taps Delete all data and cancels the confirmation
- **THEN** books, entries, photos, goals and sync stay as they were

#### Scenario: Confirm
- **GIVEN** books, entries, a cover photo and sync turned on
- **WHEN** the reader taps Delete all data and confirms
- **THEN** the app has no books, entries or photos, sync is off, nothing is uploaded, and Today shows "Start with one book" with the toast "All data deleted" without an Undo button

#### Scenario: Still empty after reload
- **WHEN** the reader reloads the app after deleting all data
- **THEN** the app is still empty and the backup reminder behaves as on a first start

### Requirement: Icon badge setting
Where the browser supports app badges, Settings SHALL offer a toggle "Badge on the app icon" with a line saying it shows 1 on the home-screen icon while today's goal is not met, needs permission for notifications and sends none. Turning it on SHALL ask for notification permission from the tap; if refused the toggle stays off with a short message. The choice SHALL be stored as optional `settings.badge` (absent means off) and old exports SHALL stay valid. Where unsupported, the toggle SHALL not be shown.

#### Scenario: Permission granted
- **WHEN** the reader turns the toggle on and allows notifications
- **THEN** the toggle stays on and `settings.badge` is true

#### Scenario: Permission refused
- **WHEN** the reader turns the toggle on and refuses
- **THEN** the toggle is off, a message says why, and `settings.badge` is not set

#### Scenario: Unsupported browser
- **WHEN** the browser has no app badge support
- **THEN** Settings shows no badge toggle

### Requirement: Badge setting is a switch
The "Badge on the app icon" toggle SHALL be shown as a native switch, and its off state SHALL be clearly visible in light and dark.

#### Scenario: Off in dark
- **GIVEN** the dark theme and the badge off
- **THEN** Settings shows a switch in its off position
