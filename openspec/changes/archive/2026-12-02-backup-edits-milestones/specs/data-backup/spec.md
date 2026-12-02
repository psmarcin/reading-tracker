# Spec Delta

## ADDED Requirements

### Requirement: Backup reminder
The home screen SHALL show a quiet one-line reminder with an Export button when the last export is more than 30 days old, or when no export was ever made and reading was logged on at least 7 days. It SHALL disappear once an export is made.

#### Scenario: Old backup
- **GIVEN** the last export was 34 days ago
- **WHEN** the reader opens the app
- **THEN** the home screen shows "Last backup 34 days ago" with Export

#### Scenario: Never exported, first week
- **GIVEN** no export yet and reading logged on 3 days
- **THEN** no reminder is shown

#### Scenario: Never exported, after a week
- **GIVEN** no export yet and reading logged on 7 days
- **THEN** the home screen shows "No backup yet" with Export

#### Scenario: After exporting
- **WHEN** the reader exports from the reminder
- **THEN** the reminder disappears

### Requirement: Last backup on stats
The backup section on the stats screen SHALL state when the last export was made, or that none was made.

#### Scenario: Shown on stats
- **GIVEN** the last export was today
- **THEN** the backup section says "Last backup today"
