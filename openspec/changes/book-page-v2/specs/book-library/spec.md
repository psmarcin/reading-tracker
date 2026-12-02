# Spec Delta

## MODIFIED Requirements

### Requirement: Book detail
Tapping a book SHALL open its page with cover, title, author, format, status and progress; then its details (format, total, genre, series, source) with Edit book; then Started and Finished dates; then the log, folded, with pages read per day, edit and delete per entry; and Delete book with confirmation. Actions depend on status: Finish, Pause and Log a day while reading; Resume and Log a day when paused or DNF; Log a day when read.

#### Scenario: Delete an entry
- **WHEN** the reader deletes one entry
- **THEN** the entry is gone and pages read for the following entry are recalculated

#### Scenario: Delete a book
- **WHEN** the reader deletes a book and confirms
- **THEN** the book and its entries are removed and no longer count in stats or streak

#### Scenario: Details above the log
- **GIVEN** a book with genre Fantasy and source Library
- **WHEN** the reader opens its page
- **THEN** the details show Fantasy and Library above a folded log

### Requirement: Rate a finished book
The finish recap and the page of a read book SHALL offer an optional rating from 0.25 to 5 stars in steps of a quarter: tapping a star sets that whole number, then +¼, +½ or +¾ refine it. The rating SHALL be changeable later on the book page, and the shelf SHALL show it as partial stars.

#### Scenario: Rating at finish
- **WHEN** the reader picks 4 stars and adds +¼ in the recap
- **THEN** the book is rated 4.25 and the shelf shows four and a quarter stars

#### Scenario: Skipping the rating
- **WHEN** the reader finishes without a rating
- **THEN** the shelf shows the book without a rating

## ADDED Requirements

### Requirement: Start and finish dates
A book's page SHALL show Started, taken from its first logged day unless changed, and Finished for read books. Either date SHALL be changeable with the native date picker; Started cannot be after the first logged day nor after Finished.

#### Scenario: Automatic start
- **GIVEN** a book first logged on 28 Oct
- **THEN** its page shows Started 28 Oct

#### Scenario: Change the finish date
- **WHEN** the reader changes Finished to 1 Dec
- **THEN** the shelf files the book under 1 Dec

### Requirement: Note
A read book SHALL have one optional note, offered after finishing and editable later on its page.

#### Scenario: Write a note
- **WHEN** the reader writes "The well chapter stayed with me" on a read book
- **THEN** the page shows the note under the rating
