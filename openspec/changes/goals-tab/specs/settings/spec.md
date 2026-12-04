## ADDED Requirements

### Requirement: Settings is opened from Goals
Settings SHALL NOT be a tab. It SHALL open from the Goals tab and keep the daily goal, theme, log shortcuts, backup and sync. It SHALL NOT offer book goals.

#### Scenario: No book goal fields
- **WHEN** the reader opens Settings
- **THEN** there is no "Books per month" or "Books per year" field

#### Scenario: Reach it from Goals
- **WHEN** the reader taps the gear on the Goals tab
- **THEN** Settings opens with the daily goal first
