# Spec Delta

## MODIFIED Requirements

### Requirement: Add a book manually
The reader SHALL be able to add a book with Title, Author, Format (Paperback, E-book, Audiobook) and Total pages, or Total duration in hours and minutes for audiobooks, all required, plus an optional current position that becomes the start; positions before it never count as read. A new book is Currently Reading.

#### Scenario: New unread book
- **WHEN** the reader adds "Dune" by Frank Herbert, Paperback, 612 pages
- **THEN** Dune appears in Currently Reading at page 0 of 612

#### Scenario: Book already in progress
- **WHEN** the reader adds a book with current page 120
- **THEN** the book shows page 120 and no pages read are recorded for the add

#### Scenario: Missing total pages
- **WHEN** the reader submits the form without total pages
- **THEN** the book is not added and the field is flagged

#### Scenario: Audiobook
- **WHEN** the reader adds an audiobook of 16 h 10 min
- **THEN** it appears with a duration of 16 h 10 min and position 0 h 0 min

### Requirement: Generated covers
Every book without a cover photo SHALL have a cover drawn by the app from its title: a colour chosen deterministically from the title, with the title on it. The same book SHALL get the same cover everywhere.

#### Scenario: Stable colour
- **GIVEN** a book titled "Piranesi" without a photo
- **THEN** its cover has the same colour on home, in the log window, in the recap and on the shelf, on every app start

## ADDED Requirements

### Requirement: Cover photo
The add and edit form SHALL let the reader pick a cover photo from the phone. The app SHALL shrink it on the device before storing it, and show it wherever the book's cover appears. Removing the photo brings back the generated cover.

#### Scenario: Pick a photo
- **WHEN** the reader picks a photo of the cover
- **THEN** the book shows that photo on home, the shelf and its page

#### Scenario: Remove it
- **WHEN** the reader removes the photo
- **THEN** the generated cover is back

### Requirement: More options
Genre, Series (name and volume number) and Source SHALL sit under a "More options" section that starts folded on both add and edit. Genre and Source SHALL be chosen from lists.

#### Scenario: Folded by default
- **WHEN** the reader opens Add book
- **THEN** More options is folded and shows which fields it holds

### Requirement: Edit book details
A book's page SHALL offer Edit book, opening the same form filled in. Total pages or duration SHALL NOT go below the highest logged position.

#### Scenario: Fix the author
- **WHEN** the reader corrects the author and saves
- **THEN** the book shows the new author everywhere

#### Scenario: Too few pages
- **GIVEN** a book logged up to page 340
- **WHEN** the reader sets total pages to 300
- **THEN** the form refuses with the allowed minimum
