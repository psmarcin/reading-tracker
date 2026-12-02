## ADDED Requirements

### Requirement: To read status
The add form SHALL offer "Reading now" (default) or "To read". A To read book SHALL NOT appear on Home, in the log window's book list, in goals, in stats or in the shelf summary until it is started.

#### Scenario: Add to the pile
- **WHEN** the reader adds a book with To read chosen
- **THEN** the book is saved with the status To read and Home is unchanged

#### Scenario: Default
- **WHEN** the reader adds a book without changing the choice
- **THEN** the book is reading, as before

### Requirement: To read on the Shelf
The Shelf SHALL show To read with its count after Currently Reading, each book with its cover, title, author and a Start button, and search SHALL filter it like the other sections. With no To read books the section SHALL NOT be shown.

#### Scenario: Pile on the Shelf
- **GIVEN** two To read books
- **WHEN** the reader opens the Shelf
- **THEN** To read (2) lists both with a Start button

#### Scenario: Search
- **WHEN** the reader searches for the author of a To read book
- **THEN** that book stays visible in To read

### Requirement: Start a To read book
Start on the Shelf and Start reading on the book's page SHALL make the book reading from today, so it appears on Home and in the log window. A To read book's page SHALL show the status To read and SHALL NOT offer Log a day, Pause or Finish by.

#### Scenario: Start from the Shelf
- **GIVEN** a To read book
- **WHEN** the reader taps Start
- **THEN** the book is reading, started today, and shows on Home

#### Scenario: Book page
- **WHEN** the reader opens a To read book's page
- **THEN** it shows To read and Start reading, and no Log a day
