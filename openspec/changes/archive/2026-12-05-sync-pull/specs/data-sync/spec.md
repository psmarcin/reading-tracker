## RENAMED Requirements

- FROM: `### Requirement: Restore from sync`
- TO: `### Requirement: Link this device`

## ADDED Requirements

### Requirement: Versioned copies
The sync server SHALL number each upload of an id and return the number as `ETag` on uploads and reads. An upload with `If-Match` naming another number than the current one SHALL be refused with 412 and store nothing. A read with `If-None-Match` naming the current number SHALL answer 304 without the copy. An upload without `If-Match` SHALL be stored as before.

#### Scenario: Stale upload
- **GIVEN** a device uploaded version 3, and another device then uploaded version 4
- **WHEN** the first device uploads naming version 3
- **THEN** the server answers 412 and still holds version 4

#### Scenario: Nothing new
- **WHEN** a device reads naming the current version
- **THEN** the server answers 304

### Requirement: Pull newer copies
While sync is on, the app SHALL ask for a newer server copy when it opens, comes back to the screen and comes back online. A newer copy SHALL replace the data on this device without asking when this device has no changes waiting; it SHALL wait while a sheet is open, the add or edit form is shown or a field has focus. When this device has changes waiting and the server copy changed too, neither copy SHALL be overwritten: uploads stop and Settings says the copies differ.

#### Scenario: Read on the phone, open the computer
- **GIVEN** sync is on with the same key on a phone and a computer
- **WHEN** the reader logs a day on the phone and later opens the app on the computer
- **THEN** the computer shows the new entry

#### Scenario: Both devices changed
- **GIVEN** the phone has a change waiting to upload and the computer uploaded meanwhile
- **WHEN** the phone tries to upload or pull
- **THEN** neither copy is overwritten and Settings says the copies differ

## MODIFIED Requirements

### Requirement: Automatic upload
While sync is on, a save SHALL upload the whole encrypted data about 10 seconds after the last change, naming the server version this device last matched. An upload that fails or happens offline SHALL be retried when the app opens or the phone comes back online. Settings SHALL show when the last upload succeeded, or that uploads are failing. Sync SHALL never block or slow saving on the phone.

#### Scenario: Upload after a change
- **GIVEN** sync is on
- **WHEN** the reader logs a day
- **THEN** the data is uploaded within about 10 seconds
- **AND** Settings says "Last synced just now"

#### Scenario: Offline
- **GIVEN** sync is on and the phone is offline
- **WHEN** the reader logs a day
- **THEN** the entry is saved on the phone as usual
- **AND** the upload happens when the app is next opened online

### Requirement: Link this device
Settings SHALL offer "Link this device": the reader pastes a sync key, the app downloads and decrypts the copy, checks it exactly like an imported file, asks for confirmation with the book and entry counts, then replaces all data and keeps sync on with that key, so this device stays up to date from then on. A malformed key, a wrong code, a missing copy or data that fails the check SHALL change nothing and say why.

#### Scenario: New phone
- **GIVEN** a server copy with 12 books
- **WHEN** the reader pastes its sync key on a new phone and confirms
- **THEN** the app holds the 12 books and sync is on

#### Scenario: Wrong code
- **WHEN** the reader pastes a sync key with no server copy
- **THEN** the app says no copy was found and nothing is changed
