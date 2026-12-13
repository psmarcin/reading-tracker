# data-sync Specification

## Purpose

Keeps an encrypted copy of the reading data off the phone, uploaded automatically and restorable with a sync key, on a server that cannot read it.

## Requirements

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

### Requirement: Uploads never stall
An upload SHALL give up after 30 seconds and be retried like any failed upload. A pending change SHALL be uploaded right away when the app goes to the background.

#### Scenario: Hung request
- **GIVEN** sync is on and the server never answers
- **WHEN** 30 seconds pass
- **THEN** Settings says uploads are failing and the next change uploads again

#### Scenario: Backgrounded soon after a change
- **WHEN** the reader logs a day and leaves the app within 10 seconds
- **THEN** the upload starts as the app goes to the background

### Requirement: Pause after a reset
When the app had to set its saved data aside and start empty, sync SHALL pause instead of uploading, so the server copy is kept. Settings SHALL say sync is paused because the data on this phone was reset, and offer Restore from sync and Resume sync. Resume SHALL upload the current data.

#### Scenario: Unreadable data on open
- **GIVEN** sync is on and the saved data cannot be read
- **WHEN** the app starts empty and the reader adds a book
- **THEN** nothing is uploaded and Settings says sync is paused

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
While sync is on, the app SHALL ask for a newer server copy when it opens, comes back to the screen and comes back online. A newer copy SHALL replace the data on this device without asking when this device has no changes waiting; it SHALL wait while a sheet is open, the add or edit form is shown or a field has focus. When this device has changes waiting and the server copy changed too, the two SHALL be merged (see "Merge both devices' changes").

#### Scenario: Read on the phone, open the computer
- **GIVEN** sync is on with the same key on a phone and a computer
- **WHEN** the reader logs a day on the phone and later opens the app on the computer
- **THEN** the computer shows the new entry

#### Scenario: Both devices changed
- **GIVEN** the phone has a change waiting to upload and the computer uploaded meanwhile
- **WHEN** the phone tries to upload or pull
- **THEN** the two copies are merged and the result is uploaded

### Requirement: Pull to refresh on Today
While sync is on, pulling down from the top of the Today screen SHALL show a ring that follows the finger, and letting go past the threshold SHALL sync now: upload a waiting change, then fetch a newer copy as an automatic pull does. The ring SHALL spin while syncing, and a toast SHALL say whether the data was updated, was up to date, or why it could not sync. Other tabs, an open sheet or sync off SHALL not react.

#### Scenario: Newer copy
- **GIVEN** the other device logged today
- **WHEN** the reader pulls down on Today and lets go
- **THEN** today's reading appears and the toast says "Updated from your other device."

#### Scenario: Nothing new
- **WHEN** the reader pulls to refresh with nothing newer on the server
- **THEN** the toast says "Up to date."

#### Scenario: Short pull
- **WHEN** the reader lets go before the ring is ready
- **THEN** nothing is synced

### Requirement: Merge both devices' changes
When this device has changes waiting and the server copy changed too, the app SHALL merge them against the copy it last synced: books by id, entries by book and date, settings by key. A change made on one side only SHALL be kept, deletes included. When both changed the same record, an entry SHALL keep the higher page and a book or setting this device's version. When this device has no copy it last synced, a book or setting that differs SHALL take the server's version, an entry the higher page, and a record on one side only SHALL be kept. The result SHALL replace the data here and be uploaded. If it cannot be merged, neither copy SHALL change.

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

#### Scenario: No copy last synced
- **GIVEN** a device without a copy it last synced holds a book as reading, and the server copy has it finished and rated
- **WHEN** the device merges
- **THEN** the book is finished and rated on both devices, with the entries of both

### Requirement: Sync now in Settings
While sync is on and not paused, the Sync panel in Settings SHALL offer Sync now. Pressing it SHALL sync as pull to refresh does; while it runs the button SHALL say "Syncing…" and be disabled, and then a toast SHALL say what happened, with no Undo. Today SHALL show no sync button.

#### Scenario: Sync now
- **WHEN** the reader presses Sync now in Settings
- **THEN** the button says Syncing… until the sync ends, and then a toast says what happened

### Requirement: Long unused device
A device linked before merges existed SHALL store the copy it last synced when it opens with nothing waiting and a known version, before any save made while opening (a cover photo moved, a paused book back). A device with neither a version nor that copy SHALL merge with the server copy before it uploads, instead of replacing it.

#### Scenario: Opening saves something
- **GIVEN** a computer last synced weeks ago, with a cover photo still inline, and the phone has since finished a book
- **WHEN** the computer opens and moves the photo
- **THEN** the merge keeps the phone's finished book and the computer's photo

#### Scenario: No version yet
- **GIVEN** a computer linked before versions existed, with a change waiting
- **WHEN** it opens
- **THEN** it merges with the server copy and uploads naming the server's version, and the phone's changes stay
