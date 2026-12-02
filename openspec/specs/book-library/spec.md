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
When a saved page equals total pages, or the reader marks a book finished, the system SHALL show a three-card recap: the cover with "Finished" and a "Not finished yet" way out; the numbers (days taken, pages, pages per day, best day, reading days, which book of the year it is); and an optional rating with the finish date and "Add to shelf". Only "Add to shelf" finishes the book. The finish date defaults to the entry date, or to the last entry date when finished manually, and is editable.

#### Scenario: Last page logged
- **WHEN** the reader saves page 662 of 662 for yesterday and goes through the recap
- **THEN** the book moves to the shelf with yesterday as finish date

#### Scenario: Declines the prompt
- **WHEN** the reader saves the last page and chooses "Not finished yet"
- **THEN** the entry is saved and the book stays in progress

#### Scenario: Manual finish
- **WHEN** the reader marks a book at page 640 of 662 as finished and adds it to the shelf
- **THEN** the book moves to the shelf with the date of its last entry as finish date

#### Scenario: Recap numbers
- **GIVEN** a 662-page book first logged 19 days before its finish with reading on 17 of those days
- **THEN** the recap shows 19 days, 662 pages, about 35 a day and 17 reading days

### Requirement: Rate a finished book
The finish recap SHALL offer an optional rating of 1 to 5 stars. The rating SHALL be changeable later from the shelf or the book detail.

#### Scenario: Rating at finish
- **WHEN** the reader picks 4 stars and adds the book to the shelf
- **THEN** the shelf shows the book with 4 stars

#### Scenario: Skipping the rating
- **WHEN** the reader adds the book to the shelf without stars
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
The shelf SHALL lead with the number of books finished this year, their total pages and average rating, then show books in progress as covers with their percent read, each opening the book's page, then finished books newest first as covers with rating and finish date, grouped by year, with abandoned books in a separate section below. Books in progress SHALL NOT count in the summary.

#### Scenario: Summary
- **GIVEN** two books finished this year with 4 and 5 stars and 900 pages in total
- **THEN** the shelf leads with 2 books, 900 pages and average 4.5

#### Scenario: Ordering and grouping
- **GIVEN** books finished in March 2026, November 2026 and December 2025
- **THEN** November comes before March under 2026, then 2025

#### Scenario: Books in progress
- **GIVEN** two books in progress and one finished this year
- **THEN** the shelf shows "Reading now" with the two covers and their percent, the summary still says 1 book, and tapping a cover opens that book's page

### Requirement: Book detail
Tapping a book's title SHALL open its detail, where the reader can edit title and total pages, see its entries (date, page, pages read), delete a single entry, and delete the book with all its entries after confirmation. Total pages SHALL NOT be set below the highest logged page.

#### Scenario: Delete an entry
- **WHEN** the reader deletes one entry
- **THEN** the entry is gone and pages read for the following entry are recalculated

#### Scenario: Delete a book
- **WHEN** the reader deletes a book and confirms
- **THEN** the book and its entries are removed and no longer count in stats or streak

### Requirement: Generated covers
Every book SHALL have a cover drawn by the app from its title: a colour chosen deterministically from the title, with the title on it. The same book SHALL get the same cover everywhere.

#### Scenario: Stable colour
- **GIVEN** a book titled "Piranesi"
- **THEN** its cover has the same colour on home, in the sheet, in the recap and on the shelf, on every app start

### Requirement: First run
With no books, the home screen SHALL show the empty 7-day card and one invitation to add the book the reader is reading now.

#### Scenario: Empty app
- **GIVEN** no books
- **WHEN** the reader opens the app
- **THEN** the reader sees the empty week and an "Add a book" button
