# book-library Specification

## Purpose

Manages the books the reader tracks: adding them, finishing or abandoning them, rating them, and looking back at finished ones.

## Requirements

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
The finish recap and the page of a read book SHALL offer an optional rating from 0.25 to 5 stars in steps of a quarter: tapping a star sets that whole number, then +¼, +½ or +¾ refine it. The rating SHALL be changeable later on the book page, and the shelf SHALL show it as partial stars.

#### Scenario: Rating at finish
- **WHEN** the reader picks 4 stars and adds +¼ in the recap
- **THEN** the book is rated 4.25 and the shelf shows four and a quarter stars

#### Scenario: Skipping the rating
- **WHEN** the reader finishes without a rating
- **THEN** the shelf shows the book without a rating

### Requirement: Shelf
The shelf SHALL lead with the number of books finished this year, their total pages and average rating; then Currently Reading; then Read, newest finish first, grouped by year or, with the switch, by month; then Paused and DNF, each folded with its count. Every cover opens the book's page. Books in progress SHALL NOT count in the summary.

#### Scenario: Summary
- **GIVEN** two books finished this year with 4 and 5 stars and 900 pages in total
- **THEN** the shelf leads with 2 books, 900 pages and average 4.5

#### Scenario: Ordering and grouping
- **GIVEN** books finished in March 2026, November 2026 and December 2025
- **THEN** November comes before March under 2026, then 2025

#### Scenario: Books in progress
- **GIVEN** two books in progress and one finished this year
- **THEN** the shelf shows Currently Reading with the two covers and their percent, the summary still says 1 book, and tapping a cover opens that book's page

#### Scenario: By month
- **GIVEN** books finished in November and December 2026
- **WHEN** the reader switches to Month
- **THEN** Read shows December 2026 above November 2026

#### Scenario: Folded statuses
- **GIVEN** two paused books and one DNF
- **THEN** Paused (2) and DNF (1) are folded until tapped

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

### Requirement: Generated covers
Every book without a cover photo SHALL have a cover drawn by the app from its title: a colour chosen deterministically from the title, with the title on it. The same book SHALL get the same cover everywhere.

#### Scenario: Stable colour
- **GIVEN** a book titled "Piranesi" without a photo
- **THEN** its cover has the same colour on home, in the log window, in the recap and on the shelf, on every app start

### Requirement: First run
With no books, the home screen SHALL show the empty 7-day card and one invitation to add the book the reader is reading now.

#### Scenario: Empty app
- **GIVEN** no books
- **WHEN** the reader opens the app
- **THEN** the reader sees the empty week and an "Add a book" button

### Requirement: Pause, quit and resume
A reading book's page SHALL offer Pause with: 1 week, 1 month, Indefinitely, and Quit reading. The first three set the status Paused (with a return date for the first two); Quit reading sets DNF. Paused and DNF books SHALL NOT appear in Currently Reading; their page SHALL offer Resume, which makes them reading again with their entries intact. Logging a past day SHALL work whatever the book's status.

#### Scenario: Pause for a week
- **WHEN** the reader pauses a book for 1 week on 2 Dec
- **THEN** it leaves Currently Reading and its page says it returns on 9 Dec

#### Scenario: Quit
- **WHEN** the reader chooses Quit reading
- **THEN** the book is DNF and leaves Currently Reading

#### Scenario: Resume
- **WHEN** the reader resumes a paused or DNF book
- **THEN** it is back in Currently Reading at its last logged page

### Requirement: Paused books return
On opening the app, or returning to it, every paused book whose return date has come SHALL become reading again, and the app SHALL show one message naming the returned books. Indefinitely paused books never return by themselves.

#### Scenario: One book back
- **GIVEN** a book paused for 1 week on 2 Dec
- **WHEN** the reader opens the app on 9 Dec
- **THEN** the book is in Currently Reading and a message says it is back

#### Scenario: Several at once
- **GIVEN** two books whose pauses ended
- **WHEN** the reader opens the app
- **THEN** one message names both books

#### Scenario: Indefinite pause
- **GIVEN** a book paused indefinitely 3 months ago
- **WHEN** the reader opens the app
- **THEN** it is still paused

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

### Requirement: Search the shelf
A search field SHALL filter all shelf sections by title, author or series name, ignoring case and Polish diacritics, as the reader types; sections with no match hide, and clearing the field shows everything.

#### Scenario: By author
- **WHEN** the reader types "sapkow"
- **THEN** only books by Andrzej Sapkowski remain

#### Scenario: Diacritics
- **WHEN** the reader types "zyczenie"
- **THEN** "Ostatnie życzenie" is found

#### Scenario: By series
- **WHEN** the reader types "wiedzmin"
- **THEN** books of the Wiedźmin series are found

### Requirement: Pause until a date
The pause sheet SHALL offer "Until a date" with the native date picker, limited to tomorrow or later. Choosing a date SHALL pause the book with that return date, and the book SHALL return on that day like the other pauses. A date before tomorrow SHALL be refused with a message and change nothing.

#### Scenario: Pick a date
- **GIVEN** today is 2 Dec
- **WHEN** the reader pauses a book until 20 Dec
- **THEN** the book is paused, its page says it returns on 20 Dec, and it is back on Home on 20 Dec

#### Scenario: Today refused
- **WHEN** the reader picks today
- **THEN** a message is shown and the book stays reading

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
