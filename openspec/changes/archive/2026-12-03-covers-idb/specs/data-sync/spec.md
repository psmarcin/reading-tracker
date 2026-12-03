## ADDED Requirements

### Requirement: Upload size limit
The Worker SHALL refuse uploads over 20 MB with 413 and store nothing. The app SHALL upload cover photos inline in the data, and restoring a copy SHALL move them to IndexedDB. This replaces the 5 MB limit in "Sync server storage".

#### Scenario: Size limit
- **WHEN** an upload is larger than 20 MB
- **THEN** the Worker answers 413 and stores nothing

#### Scenario: Upload at the limit
- **WHEN** an upload is exactly 20 MB
- **THEN** the Worker stores it

#### Scenario: Covers in the upload
- **GIVEN** books with cover photos kept in IndexedDB
- **WHEN** the app uploads
- **THEN** the encrypted data holds the photos as data URLs on their books
