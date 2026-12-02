## ADDED Requirements

### Requirement: Upload rate limit
The Worker SHALL accept at most 10 uploads per 60 seconds from one client IP and answer further uploads with 429 and a Retry-After header, without writing anything. Reads SHALL NOT be limited. The app SHALL treat 429 as a failed upload and retry later.

#### Scenario: Burst of uploads
- **GIVEN** 10 uploads from one IP within a minute
- **WHEN** an 11th upload arrives in the same minute
- **THEN** the Worker answers 429 and stores nothing

#### Scenario: Reads unaffected
- **GIVEN** an IP over the upload limit
- **WHEN** it reads a copy
- **THEN** the copy is returned
