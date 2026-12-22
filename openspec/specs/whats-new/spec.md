# whats-new Specification

## Purpose

Tells the reader what changed after the app updates, and gives every version a release with the same notes on GitHub and the self-hosted git host.

## Requirements

### Requirement: What's new after an update
When the app opens with a version (the newest changelog entry) that differs from the last one shown on this device, it SHALL show a "What's new" sheet listing the items of each unseen version, newest first, at most five versions, and SHALL record the version so the sheet appears only once. A device with no saved books and no recorded version SHALL show nothing and record the version.

#### Scenario: Update
- **GIVEN** saved books and last shown version A
- **WHEN** the app opens at version B
- **THEN** the sheet lists B's items, Close dismisses it, and the next open shows no sheet

#### Scenario: Several updates
- **GIVEN** last shown version A and versions C, B, A
- **WHEN** the app opens
- **THEN** the sheet lists C's items, then B's

#### Scenario: First open after this feature
- **GIVEN** saved books and no recorded version
- **WHEN** the app opens
- **THEN** the sheet lists the newest version's items once

#### Scenario: Fresh install
- **GIVEN** no saved books and no recorded version
- **WHEN** the app opens
- **THEN** no sheet appears and the next update shows only what is newer

### Requirement: Version in Settings
Settings SHALL show the app version and a What's new control that opens the sheet with the latest versions.

#### Scenario: Reopen the notes
- **WHEN** the reader taps What's new in Settings
- **THEN** the sheet opens with the current version first

### Requirement: Release notes
Each version SHALL get a release tagged `v<version>` on GitHub, created automatically after a successful deploy, and on the self-hosted git host, created by a local command. Its notes SHALL hold the version's items and the commit subjects since the previous release.

#### Scenario: New version deployed
- **GIVEN** a push to main with a new newest version that passes the checks and deploys
- **THEN** a GitHub release `v<version>` exists with those notes

#### Scenario: No new version
- **GIVEN** a push to main whose newest version already has a release
- **THEN** no release is created

#### Scenario: Self-hosted release
- **WHEN** the release command runs for a version with no self-hosted release
- **THEN** a release `v<version>` with the same notes exists on the self-hosted git host

### Requirement: One heading per day
The What's new sheet SHALL group versions released on the same day under one date heading, newest items first.

#### Scenario: Two releases in a day
- **GIVEN** versions 2026.12.22.2 and 2026.12.22
- **WHEN** the sheet lists both
- **THEN** it shows "22 Dec 2026" once, with the items of 2026.12.22.2 above those of 2026.12.22
