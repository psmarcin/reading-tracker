## ADDED Requirements

### Requirement: Merge both devices' changes
When this device has changes waiting and the server copy changed too, the app SHALL merge them against the copy it last synced: books by id, entries by book and date, settings by key. A change made on one side only SHALL be kept, deletes included. When both changed the same record, an entry SHALL keep the higher page and a book or setting this device's version. The result SHALL replace the data here and be uploaded. If it cannot be merged, neither copy SHALL change.

#### Scenario: Different changes on each device
- **GIVEN** the computer renamed a book and added another, and the offline phone logged today and added a book
- **WHEN** the phone syncs
- **THEN** both devices end with all three books, the new name and today's entry

#### Scenario: Same day logged on both
- **GIVEN** both devices logged the same book on the same day, at pages 50 and 60
- **THEN** the merged entry is at page 60

#### Scenario: Server copy unreadable
- **WHEN** the server copy fails the import check during a merge
- **THEN** nothing is replaced and Settings says the changes could not be merged

### Requirement: Sync now on desktop
On devices with a mouse or trackpad, Today SHALL show a Sync now button while sync is on, with a tooltip giving the last sync time. Pressing it SHALL sync as pull to refresh does, spin while syncing and show the same toast. Touch devices SHALL not show it.

#### Scenario: Sync now
- **WHEN** the reader clicks Sync now on the computer
- **THEN** the button spins, and then a toast says what happened

## MODIFIED Requirements

### Requirement: Pull newer copies
While sync is on, the app SHALL ask for a newer server copy when it opens, comes back to the screen and comes back online. A newer copy SHALL replace the data on this device without asking when this device has no changes waiting; it SHALL wait while a sheet is open, the add or edit form is shown or a field has focus. When this device has changes waiting and the server copy changed too, the two SHALL be merged (see "Merge both devices' changes").

#### Scenario: Read on the phone, open the computer
- **GIVEN** sync is on with the same key on a phone and a computer
- **WHEN** the reader logs a day on the phone and later opens the app on the computer
- **THEN** the computer shows the new entry

#### Scenario: Both devices changed
- **GIVEN** the phone has a change waiting to upload and the computer uploaded meanwhile
- **WHEN** the phone tries to upload or pull
- **THEN** the two copies are merged and the result is uploaded
