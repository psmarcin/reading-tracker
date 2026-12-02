## MODIFIED Requirements

### Requirement: Backup reminder
The home screen SHALL show a quiet one-line reminder with a "Back up now" button when the last export is more than 7 days old, or when no export was ever made and reading was logged on at least 7 days. It SHALL disappear once an export is made.

#### Scenario: Old backup
- **GIVEN** the last export was 8 days ago
- **WHEN** the reader opens the app
- **THEN** the home screen shows "Last backup 8 days ago" with Back up now

#### Scenario: Backup a week old
- **GIVEN** the last export was 7 days ago
- **THEN** no reminder is shown

#### Scenario: Never exported, first week
- **GIVEN** no export yet and reading logged on 3 days
- **THEN** no reminder is shown

#### Scenario: Never exported, after a week
- **GIVEN** no export yet and reading logged on 7 days
- **THEN** the home screen shows "No backup yet" with Back up now

#### Scenario: After exporting
- **WHEN** the reader taps Back up now and saves the file
- **THEN** the reminder disappears
