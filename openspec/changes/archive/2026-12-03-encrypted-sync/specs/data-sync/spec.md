## ADDED Requirements

### Requirement: Turn on sync
Settings SHALL offer "Turn on sync", which asks once for the sync server address. Turning it on SHALL create a random code on the phone (128 bits) and show the sync key (the server address and the code together) with a Copy button and a line saying it is the only way to restore the data, then start syncing. The sync key SHALL stay on the phone in its own storage key, outside the data blob and outside exports. The server address SHALL NOT appear in the app's source or deployed files.

#### Scenario: First turn on
- **WHEN** the reader taps Turn on sync and pastes the server address
- **THEN** Settings shows the sync key, Copy and "Sync is on"
- **AND** the data is uploaded

#### Scenario: Code not exported
- **GIVEN** sync is on
- **WHEN** the reader exports
- **THEN** the file holds neither the code nor the server address

#### Scenario: Not a server address
- **WHEN** the reader pastes text that is not an https address
- **THEN** sync stays off and the app says so

### Requirement: Private by design
The server SHALL only receive an id, a write token and ciphertext, all derived on the phone from the recovery code with HKDF-SHA256: the id and the write token as separate derivations, the data encrypted with AES-GCM under a third. Nothing that names the reader SHALL be sent.

#### Scenario: Server copy unreadable
- **WHEN** the data is uploaded
- **THEN** the request body is not readable JSON and the request carries no book title

### Requirement: Automatic upload
While sync is on, a save SHALL upload the whole encrypted data about 10 seconds after the last change. An upload that fails or happens offline SHALL be retried when the app opens or the phone comes back online. Settings SHALL show when the last upload succeeded, or that uploads are failing. Sync SHALL never block or slow saving on the phone.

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

### Requirement: Restore from sync
Settings SHALL offer "Restore from sync": the reader pastes a sync key, the app downloads and decrypts the copy, checks it exactly like an imported file, asks for confirmation with the book and entry counts, then replaces all data and keeps sync on with that key. A malformed key, a wrong code, a missing copy or data that fails the check SHALL change nothing and say why.

#### Scenario: New phone
- **GIVEN** a server copy with 12 books
- **WHEN** the reader pastes its sync key on a new phone and confirms
- **THEN** the app holds the 12 books and sync is on

#### Scenario: Wrong code
- **WHEN** the reader pastes a sync key with no server copy
- **THEN** the app says no copy was found and nothing is changed

### Requirement: Turn off sync
Settings SHALL offer "Turn off sync", which forgets the sync key on the phone after a confirmation that says the server copy can then only be restored with the saved sync key.

#### Scenario: Turn off
- **WHEN** the reader turns sync off and confirms
- **THEN** no further uploads happen and Settings offers Turn on sync again

### Requirement: Sync server storage
The Worker SHALL store the latest copy under the id and one copy per day kept for 7 days. A copy not updated for a year SHALL expire. The first upload for an id SHALL record a hash of its write token; later uploads with another token SHALL be refused. Uploads over 20 MB and ids that are not 64 hex characters SHALL be refused. Reads SHALL need only the id. Only the origins listed in the Worker's ALLOWED_ORIGINS secret SHALL be allowed by CORS.

#### Scenario: Wrong write token
- **GIVEN** a copy uploaded with one token
- **WHEN** an upload for the same id carries another token
- **THEN** the Worker answers 403 and the copy is unchanged

#### Scenario: Daily copies
- **WHEN** a copy is uploaded on two days
- **THEN** the Worker holds a copy for each day and the latest under the id
