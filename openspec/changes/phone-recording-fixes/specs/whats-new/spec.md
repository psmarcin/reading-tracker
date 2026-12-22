## ADDED Requirements

### Requirement: One heading per day
The What's new sheet SHALL group versions released on the same day under one date heading, newest items first.

#### Scenario: Two releases in a day
- **GIVEN** versions 2026.12.22.2 and 2026.12.22
- **WHEN** the sheet lists both
- **THEN** it shows "22 Dec 2026" once, with the items of 2026.12.22.2 above those of 2026.12.22
