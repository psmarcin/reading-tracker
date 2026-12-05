# Spec Delta

## ADDED Requirements

### Requirement: Look up a book
The add form SHALL offer a search field with a Search button above the book fields, taking a title, author or ISBN. Submitting it SHALL list up to 8 matching books from Open Library, each with a small cover, title, author, first published year and pages; a missing year or page count is left out. Nothing SHALL be searched while the reader types. The edit form SHALL NOT offer the lookup.

#### Scenario: Search by title
- **WHEN** the reader types "The Glass Orchard" and taps Search
- **THEN** a list of matching books appears, each showing cover, title, author, year and pages

#### Scenario: Typing does not search
- **WHEN** the reader types in the search field without submitting
- **THEN** no request is made and no list appears

#### Scenario: Edit form
- **WHEN** the reader opens Edit book
- **THEN** there is no search field

### Requirement: A picked result fills the add form
Tapping a result SHALL fill Title and Author, fold the result list away and leave every filled field editable. Total pages SHALL fill only when the format is Paperback or E-book and the result has a page count; with Audiobook selected the duration fields SHALL stay as they are. Genre, Series and Source SHALL NOT be filled. The book is added only when the reader taps Add.

#### Scenario: Paperback
- **GIVEN** the format is Paperback
- **WHEN** the reader picks a result with 320 pages
- **THEN** Title, Author and Total pages 320 are filled, nothing is added yet, and each field can still be changed

#### Scenario: Audiobook
- **GIVEN** the format is Audiobook
- **WHEN** the reader picks a result with 320 pages
- **THEN** Title and Author are filled and Total duration stays empty

#### Scenario: Result without pages
- **WHEN** the reader picks a result that has no page count
- **THEN** Title and Author are filled and Total pages keeps what it held

### Requirement: A picked result brings its cover
Picking a result that has a cover SHALL download the image, shrink it on the device like a chosen photo and show it in the form's cover preview; on Add it SHALL be stored like any cover photo, and Remove photo SHALL work on it. When the image cannot be downloaded or read, the form SHALL stay filled, say that the cover could not be loaded, and the book SHALL still be addable without a cover.

#### Scenario: Cover stored
- **WHEN** the reader picks a result with a cover and taps Add
- **THEN** the book shows that cover, stored in the cover store as a shrunk photo

#### Scenario: Cover fails
- **WHEN** the reader picks a result and its cover cannot be downloaded
- **THEN** Title, Author and pages are filled, a message says the cover could not be loaded, and Add saves the book with its generated cover

### Requirement: Add waits for a picked cover
When the reader taps Add while a picked result's cover is still downloading, Add SHALL show "Adding…" and wait for the download, at most 8 seconds, then save the book once, with the cover or, if the download failed, without it. Leaving the form while Add waits SHALL add nothing.

#### Scenario: Slow cover
- **GIVEN** the reader picked a result whose cover takes 2 seconds to arrive
- **WHEN** the reader taps Add at once
- **THEN** Add shows "Adding…", and when the cover arrives the book is added with it

#### Scenario: Slow cover fails
- **GIVEN** Add is waiting for a cover
- **WHEN** the download fails, or the reader taps Add again
- **THEN** the book is added once, without a cover

#### Scenario: Cancel while waiting
- **GIVEN** Add is waiting for a cover
- **WHEN** the reader taps Cancel
- **THEN** no book is added

### Requirement: Lookup failures are plain messages
The lookup SHALL never show an empty list. With no connection it SHALL say that looking up needs a connection, without making a request. No matches, a search that takes longer than 8 seconds and a network error SHALL each show a short message that the details can be typed instead. A new search SHALL cancel the one before it, whose answer SHALL NOT be shown.

#### Scenario: Offline
- **GIVEN** the phone has no connection
- **WHEN** the reader taps Search
- **THEN** a message says looking up needs a connection and no request is made

#### Scenario: No results
- **WHEN** a search finds nothing
- **THEN** a message says no books were found and no list is shown

#### Scenario: Network error
- **WHEN** the search request fails or times out
- **THEN** a message says the search did not work and the details can be typed

#### Scenario: Second search
- **GIVEN** a search for "glass" has not answered yet
- **WHEN** the reader searches "orchard"
- **THEN** only the results for "orchard" are shown, also when the answer for "glass" arrives later

### Requirement: Manual add is unaffected by the lookup
Adding a book without using the lookup SHALL work as before, online or offline, and a failed or unanswered lookup SHALL NOT block or change the book fields.

#### Scenario: Offline manual add
- **GIVEN** the phone has no connection
- **WHEN** the reader types title, author and total pages and taps Add
- **THEN** the book is added

#### Scenario: After a failed search
- **GIVEN** a search ended with an error message
- **WHEN** the reader fills the fields by hand and taps Add
- **THEN** the book is added with the typed values

### Requirement: Lookup sends only the query
A search SHALL send only the typed query to openlibrary.org, and a pick only the request for that result's cover image. No book, entry, setting, identifier, cookie or referrer SHALL be sent, and nothing SHALL be sent before the reader submits a search. Lookup answers and cover downloads SHALL NOT be stored in the offline cache.

#### Scenario: What a search sends
- **WHEN** the reader searches "glass orchard"
- **THEN** one request goes to openlibrary.org carrying that query and nothing from the reader's data

#### Scenario: Not cached
- **WHEN** a search and a cover download have finished
- **THEN** the offline cache holds only the app's own files
