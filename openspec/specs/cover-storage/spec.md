# cover-storage Specification

## Purpose

Keeps cover photos in IndexedDB instead of the localStorage blob, so photos cannot fill the small storage that holds the reading data, while exports and sync still carry them.

## Requirements

### Requirement: Covers live outside the data blob
Cover photos SHALL be stored in IndexedDB, one entry per book keyed by the book id. The data blob SHALL hold only a short marker in the book's `cover` field, and its version SHALL stay 2. The app SHALL load all covers before the first screen that shows covers is drawn, and a book whose cover is missing SHALL show its generated cover.

#### Scenario: New photo
- **WHEN** the reader saves a book with a new cover photo
- **THEN** the photo is stored in IndexedDB, the blob holds only the marker for that book, and the photo shows on home, the shelf and the book page

#### Scenario: Missing entry
- **GIVEN** a book whose marker has no stored photo
- **THEN** the book shows its generated cover

### Requirement: Existing inline covers move on first load
A cover stored inline in the blob SHALL be written to IndexedDB and confirmed before it is replaced by the marker in the blob. If IndexedDB fails, the inline cover SHALL stay and no photo SHALL be lost. The photo SHALL show the same before and after the move.

#### Scenario: Migration
- **GIVEN** a blob with a book whose cover is an inline data URL
- **WHEN** the app opens
- **THEN** the photo is in IndexedDB, the blob holds the marker, and the book still shows the photo

#### Scenario: IndexedDB unavailable
- **GIVEN** a blob with an inline cover and IndexedDB failing
- **WHEN** the app opens or the reader saves a new photo
- **THEN** the cover stays inline in the blob and still shows

### Requirement: Cover entries follow the book
Deleting a book or removing its photo SHALL delete the stored cover. A cover that cannot be stored SHALL stay inline in the blob; a blob that then cannot be saved SHALL show the existing "Could not save" message.

#### Scenario: Delete book
- **WHEN** the reader deletes a book that has a photo
- **THEN** its entry is gone from IndexedDB

#### Scenario: Remove photo
- **WHEN** the reader removes a photo and saves
- **THEN** its entry is gone from IndexedDB and the generated cover shows
