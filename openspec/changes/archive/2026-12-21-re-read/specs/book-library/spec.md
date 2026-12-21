## ADDED Requirements

### Requirement: Re-read a book
A Read or DNF book's page SHALL offer a quiet Re-read action when no later read of that book exists. Re-read SHALL add a new reading book with the same title, author, format, length, genre, series, source and cover photo, starting at the beginning and started today, linked to the read it follows, and SHALL leave the earlier read, its entries, rating, note and dates unchanged. The new read SHALL count like any book once finished.

#### Scenario: Re-read a finished book
- **GIVEN** a Read book with logged days, a rating and a note
- **WHEN** the reader taps Re-read on its page
- **THEN** Today shows the book as reading at the beginning, a toast offers Undo, and the earlier read still has its logged days, rating, note and finish date

#### Scenario: Re-read a DNF book
- **GIVEN** a DNF book stopped at page 120
- **WHEN** the reader taps Re-read
- **THEN** a new read starts at the beginning and the DNF book keeps its entries and stays DNF

#### Scenario: Only the newest read offers it
- **GIVEN** a Read book that was already re-read
- **WHEN** the reader opens the earlier read
- **THEN** it has no Re-read action

#### Scenario: Undo
- **WHEN** the reader taps Undo on the Re-read toast
- **THEN** the new read is gone and the earlier read is unchanged

#### Scenario: A finished re-read counts
- **GIVEN** a book read in March and re-read and finished in November of the same year
- **THEN** the Read shelf lists both reads and that year's books read count both

### Requirement: Reads on the book page
The page of a book read more than once SHALL show a Reads panel with how many times it was read (finished reads) and one row per read, oldest first, with its start and finish dates or its status; each other read SHALL link to its page. Deleting one read SHALL keep the remaining reads together.

#### Scenario: Count after a re-read
- **GIVEN** a book finished once and re-read, the new read in progress
- **WHEN** the reader opens either read
- **THEN** the page says Read 1 time and lists both reads, the other one linked

#### Scenario: Book read once
- **WHEN** the reader opens a book never re-read
- **THEN** there is no Reads panel

#### Scenario: Delete the middle read
- **GIVEN** three reads of a book
- **WHEN** the reader deletes the second
- **THEN** the first and third still show one Reads panel with two reads
