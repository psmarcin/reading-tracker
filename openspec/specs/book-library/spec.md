# book-library Specification

## Purpose

Manages the books the reader tracks: adding them, finishing or abandoning them, rating them, and looking back at finished ones.

## Requirements

### Requirement: Add a book manually
The reader SHALL be able to add a book with a title (required), total pages (required, whole number greater than 0) and current page (optional, default 0, at most total pages). The current page SHALL become the book's start page; pages before it SHALL never count as read. A new book has status reading.

#### Scenario: New unread book
- **WHEN** the reader adds "Dune" with 612 total pages
- **THEN** a reading book appears on the log screen at page 0 of 612

#### Scenario: Book already in progress
- **WHEN** the reader adds a book with current page 120
- **THEN** the book shows page 120 and no pages read are recorded for the add

#### Scenario: Missing total pages
- **WHEN** the reader submits the form without total pages
- **THEN** the book is not added and the field is flagged

### Requirement: Finish a book
When a saved page equals total pages, the system SHALL ask whether the book is finished. The reader SHALL also be able to mark a reading book finished manually. Finishing sets status finished and a finish date: the entry's date in the first case, the date of the last entry (editable) in the second.

#### Scenario: Last page logged
- **WHEN** the reader saves page 662 of 662 for yesterday and confirms
- **THEN** the book leaves the log screen and appears on the shelf with yesterday as finish date

#### Scenario: Declines the prompt
- **WHEN** the reader saves the last page and answers no
- **THEN** the entry is saved and the book stays in progress

#### Scenario: Manual finish
- **WHEN** the reader marks a book at page 640 of 662 as finished
- **THEN** the book moves to the shelf with the date of its last entry as finish date

### Requirement: Rate a finished book
On finishing, the system SHALL offer an optional rating of 1 to 5 stars. The rating SHALL be changeable later from the shelf or the book detail.

#### Scenario: Rating at finish
- **WHEN** the reader finishes a book and picks 4 stars
- **THEN** the shelf shows the book with 4 stars

#### Scenario: Skipping the rating
- **WHEN** the reader finishes a book and skips the rating
- **THEN** the shelf shows the book without a rating

### Requirement: Abandon and resume
The reader SHALL be able to abandon a reading book, which removes it from the log screen without marking it finished, and to resume an abandoned book, which returns it to the log screen with its entries intact.

#### Scenario: Abandon
- **WHEN** the reader abandons a book
- **THEN** it disappears from the log screen and is listed under Abandoned

#### Scenario: Resume
- **WHEN** the reader resumes an abandoned book
- **THEN** it is back on the log screen at its last logged page

### Requirement: Shelf
The shelf SHALL list finished books newest finish date first, grouped by finish year with a count per year, each showing title, finish date, rating, start date and days taken (first entry date to finish date). Abandoned books SHALL be listed in a separate section below.

#### Scenario: Ordering and grouping
- **GIVEN** books finished in March 2026, November 2026 and December 2025
- **THEN** the shelf shows "2026: 2 books" with November before March, then "2025: 1 book"

### Requirement: Book detail
Tapping a book's title SHALL open its detail, where the reader can edit title and total pages, see its entries (date, page, pages read), delete a single entry, and delete the book with all its entries after confirmation. Total pages SHALL NOT be set below the highest logged page.

#### Scenario: Delete an entry
- **WHEN** the reader deletes one entry
- **THEN** the entry is gone and pages read for the following entry are recalculated

#### Scenario: Delete a book
- **WHEN** the reader deletes a book and confirms
- **THEN** the book and its entries are removed and no longer count in stats or streak
