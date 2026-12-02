## ADDED Requirements

### Requirement: Backup wording follows sync
The Backup panel in Settings SHALL say that the data lives only on this phone when sync is off, and that sync keeps an encrypted copy off this phone and Export is a second copy when sync is on. While sync is paused, Settings SHALL say "Sync is paused" once.

#### Scenario: Sync off
- **GIVEN** sync is off
- **THEN** the Backup panel says the data lives only on this phone

#### Scenario: Sync on
- **GIVEN** sync is on
- **THEN** the Backup panel says sync keeps an encrypted copy off this phone and does not say the data lives only on it

#### Scenario: Sync paused
- **GIVEN** sync is paused
- **THEN** "Sync is paused" appears once in Settings
