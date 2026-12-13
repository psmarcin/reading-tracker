## MODIFIED Requirements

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

## ADDED Requirements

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
