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
The system SHALL show one finish sheet when a saved page equals total pages or Finished is tapped (log window or book page). The sheet SHALL show the book's cover and title, an optional rating, an optional note, the finish date and "Done", with "Not finished yet" as a way out. Only "Done" finishes the book. The finish date defaults to the entry date, or the last entry date when finished manually, and is editable. The sheet SHALL NOT show reading statistics for the book.

#### Scenario: Last page logged
- **WHEN** the reader saves page 662 of 662 for yesterday and taps Done in the finish sheet
- **THEN** the book moves to Read with yesterday as finish date

#### Scenario: Declines the prompt
- **WHEN** the reader saves the last page and chooses "Not finished yet", or dismisses the sheet
- **THEN** the entry is saved and the book stays in progress

#### Scenario: Manual finish
- **WHEN** the reader marks a book at page 640 of 662 as finished and taps Done
- **THEN** the book moves to Read with the date of its last entry as finish date

#### Scenario: Recap numbers
- **GIVEN** a 662-page book first logged 19 days before its finish
- **THEN** the finish sheet shows no days, pages per day, best day or reading-days figures

#### Scenario: One sheet
- **WHEN** the reader taps Finish on a book's page
- **THEN** a single sheet shows rating, note, finish date and Done, with no earlier step to tap through

#### Scenario: Finished from the log window
- **GIVEN** the log window open with page 650 of 662 typed
- **WHEN** the reader taps Finished
- **THEN** page 650 is saved for the selected day and the finish sheet opens with that day as finish date

### Requirement: Rate a finished book
The finish sheet and the page of a read book SHALL offer an optional rating from 0.25 to 5 stars in steps of a quarter: tapping a star sets that whole number, then +¼, +½ or +¾ refine it. The rating SHALL be changeable later on the book page, and the shelf SHALL show it as partial stars.

#### Scenario: Rating at finish
- **WHEN** the reader picks 4 stars and adds +¼ in the finish sheet
- **THEN** the book is rated 4.25 and the shelf shows four and a quarter stars

#### Scenario: Skipping the rating
- **WHEN** the reader finishes without a rating
- **THEN** the shelf shows the book without a rating

### Requirement: Shelf
The shelf SHALL lead with the number of books finished this year and their average rating to two decimals (no average when none is rated); then Currently Reading; then Read, newest finish first, grouped by year or, with the switch, by month; then Paused and DNF, each folded with its count. The lead SHALL NOT show pages or listened time: those figures live on the Yearly page. Every cover opens the book's page. Books in progress SHALL NOT count in the summary. A DNF book SHALL say where it was stopped and its total: pages for paper and e-books, hours and minutes for audiobooks.
#### Scenario: Summary
- **GIVEN** two books finished this year with 4 and 5 stars and 900 pages in total
- **THEN** the shelf leads with 2 books and "average ★ 4.50", and no pages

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

#### Scenario: Audiobooks are listened time
- **GIVEN** a 300-page paperback and a 200-page e-book finished this year, and an audiobook of 6300 minutes
- **THEN** the shelf shows 3 books and neither pages nor listened time

#### Scenario: Progress under 100
- **GIVEN** a 1000-page book at page 996
- **THEN** its percent reads 99% until the last page is logged

#### Scenario: Where a DNF book was stopped
- **GIVEN** a DNF audiobook of 600 minutes stopped at minute 339, and a DNF paperback of 300 pages stopped at page 120
- **THEN** the audiobook says "stopped at 5 h 39 min of 10 h 00 min" and the paperback "stopped at p. 120 of 300"

### Requirement: Book detail
Tapping a book SHALL open its page with cover, title, author, format, status and progress; then its details (format, total, genre, series, source) with Edit book; then Started and Finished dates; then the log, folded, with pages read per day, edit and delete per entry; and Delete book with confirmation. Actions depend on status: Finish and Pause while reading; Resume when paused or DNF; none when read. The page SHALL NOT offer Log a day.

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

#### Scenario: No Log a day
- **WHEN** the reader opens a read book's page
- **THEN** there is no Log a day button

### Requirement: Generated covers
Every book without a cover photo SHALL have a cover drawn by the app from its title: a colour chosen deterministically from the title, with the title on it. The same book SHALL get the same cover everywhere.

#### Scenario: Stable colour
- **GIVEN** a book titled "Piranesi" without a photo
- **THEN** its cover has the same colour on home, in the log window, in the recap and on the shelf, on every app start

### Requirement: First run
With no book being read, the home screen SHALL show the empty 7-day card and one invitation, with an "Add book" button, to add the book the reader is reading now. Today SHALL NOT show an Add book button otherwise.

#### Scenario: Empty app
- **GIVEN** no books
- **WHEN** the reader opens the app
- **THEN** the reader sees the empty week and an "Add book" button

#### Scenario: Books in progress
- **GIVEN** a book being read
- **THEN** Today shows no Add book button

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
A book's page SHALL show Started, taken from its first logged day unless changed, and Finished for read books. Either date SHALL be changeable with the native date picker; Started cannot be after the first logged day nor after Finished, and Finished cannot be before the last logged day. Clearing Started on a book with logged days SHALL keep the field open and say that Started follows the first logged day.

#### Scenario: Automatic start
- **GIVEN** a book first logged on 28 Oct
- **THEN** its page shows Started 28 Oct

#### Scenario: Change the finish date
- **WHEN** the reader changes Finished to 1 Dec
- **THEN** the shelf files the book under 1 Dec

#### Scenario: Clear Started with logged days
- **GIVEN** a book first logged on 28 Oct
- **WHEN** the reader clears Started and saves
- **THEN** the field stays open with a message that Started follows the first logged day, 28 Oct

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

### Requirement: Start a To read book
Start on the Shelf and Start reading on the book's page SHALL make the book reading from today, so it appears on Home and in the log window. A To read book's page SHALL show the status To read and SHALL NOT offer Log a day, Pause or Finish by.

#### Scenario: Start from the Shelf
- **GIVEN** a To read book
- **WHEN** the reader taps Start
- **THEN** the book is reading, started today, and shows on Home

#### Scenario: Book page
- **WHEN** the reader opens a To read book's page
- **THEN** it shows To read and Start reading, and no Log a day

### Requirement: Undo deleting an entry
Deleting an entry from a book's log table SHALL show an Undo toast that brings the entry back, as in the Reading log.

#### Scenario: Undo a deleted day
- **WHEN** the reader deletes a day from a book's log and taps Undo
- **THEN** the entry is back and the totals are as before

### Requirement: Finish logs the rest
When the book's last position is below its total, "Done" SHALL also save an entry at the total on the finish date, so the remaining pages or minutes count toward that day's goal, streak and stats. Nothing is added when the book is already at its total.

#### Scenario: Rest counts on the finish day
- **GIVEN** a paperback at page 640 of 662, last logged yesterday, and nothing logged today
- **WHEN** the reader finishes it with today as finish date
- **THEN** today shows 22 pages read and counts toward today's goal and streak

#### Scenario: Already at the end
- **WHEN** the reader saves page 662 of 662 and adds the book to the shelf
- **THEN** no second entry is saved

### Requirement: Back from a book page
Back on a book's page SHALL return to the screen the reader came from (Today, Shelf, Calendar or Settings). When the page was opened directly, Back SHALL go to Today for a reading book and to the Shelf otherwise. The edge swipe SHALL do the same.

#### Scenario: Back to the Shelf
- **GIVEN** a reading book
- **WHEN** the reader opens it from the Shelf and taps Back
- **THEN** the Shelf is shown

#### Scenario: Back to the Calendar
- **GIVEN** the reader is on the Calendar
- **WHEN** the reader opens a book page from there and taps Back
- **THEN** the Calendar is shown

### Requirement: Saved To read books
The add form SHALL NOT offer To read; every new book is Currently Reading. A book already saved as To read SHALL stay valid, SHALL NOT appear on Home, in the log window's book list, in goals, in stats or in the shelf summary until it is started, and SHALL be listed in the Shelf's Paused fold as "not started" with Start.

#### Scenario: Add form
- **WHEN** the reader opens Add book
- **THEN** there is no Reading now / To read choice and the added book is reading

#### Scenario: Old To read book
- **GIVEN** a book saved as To read and one paused book
- **THEN** Paused (2) lists it as not started with Start

### Requirement: Credit the rest when saving Finished
Saving Finished on a read book whose last logged position is below its total SHALL also log the rest of the book on that date, as finishing does, and say how much was counted; saving it with nothing missing SHALL only save the date.

#### Scenario: Credit the rest of an old finished book
- **GIVEN** a read book at page 640 of 662 with Finished 1 Dec
- **WHEN** the reader taps Change and Save on Finished
- **THEN** 22 pages count on 1 Dec and a message says "Counted the last 22 pages on 1 Dec"

#### Scenario: Nothing missing
- **GIVEN** a read book whose last position is its total
- **WHEN** the reader saves Finished
- **THEN** only the date is saved and no pages are added

### Requirement: Finish sheet opens without a focus ring
When the finish sheet opens, focus SHALL be on the sheet itself, not on a control, so no focus ring is drawn on open. Moving focus with the keyboard SHALL still reach every control, each showing its focus ring.

#### Scenario: Open by tap
- **WHEN** the reader taps Finish on a book's page
- **THEN** the sheet opens with no ring on the close button or any other control

#### Scenario: Keyboard
- **GIVEN** the finish sheet is open
- **WHEN** the reader presses Tab
- **THEN** focus moves to a control in the sheet and its ring shows

### Requirement: Add book from the Books tab
The Books tab SHALL show an "Add book" button, at least 44px high, in its heading row (heading left, button right). It SHALL open the add form.

#### Scenario: Add from Books
- **WHEN** the reader taps "Add book" on the Books tab
- **THEN** the add form opens

### Requirement: Paper and e-book can swap after logging
When reading is logged for a book, the edit form SHALL still allow switching between paper and e-book, keeping the start page, total pages and every logged position. Switching between an audiobook and a page format SHALL stay disabled.

#### Scenario: Paper to e-book
- **GIVEN** a paper book with logged pages
- **WHEN** the reader edits it and picks E-book
- **THEN** it saves as an e-book with the same pages and history

#### Scenario: Audiobook stays
- **GIVEN** an audiobook with logged listening
- **THEN** Paper and E-book are disabled in its edit form

### Requirement: Dystopia genre
The genre pick list SHALL include Dystopia.

#### Scenario: Pick Dystopia
- **WHEN** the reader opens the genre list in the book form
- **THEN** Dystopia is one of the options

### Requirement: Book page header with a long title
The book page header SHALL align the cover to the top of the title block and SHALL use a smaller title size for a title longer than 40 characters. A title SHALL never overflow the screen width.

#### Scenario: Long title
- **GIVEN** a book with a title of 60 characters
- **WHEN** the reader opens its page at 390px width
- **THEN** the cover top matches the title top and the title does not overflow

#### Scenario: Short title
- **GIVEN** a book with a short title
- **THEN** the title keeps its normal size

### Requirement: Cover photos fill their box
A cover photo SHALL fill its box with no padding or frame in every place covers are shown. Generated title covers SHALL keep their padding.

#### Scenario: Photo in a month slot
- **GIVEN** a book with a cover photo in a Goals month slot
- **THEN** the image covers the full cover box, with no padding

#### Scenario: Generated cover
- **GIVEN** a book without a photo
- **THEN** its cover keeps its padded title text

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
When the reader taps Add while a picked result's edition page count or cover is still downloading, Add SHALL show "Adding…" and wait for them, at most 8 seconds each, then save the book once, with what arrived. Leaving the form while Add waits SHALL add nothing.

#### Scenario: Slow cover
- **GIVEN** the reader picked a result whose cover takes 2 seconds to arrive
- **WHEN** the reader taps Add at once
- **THEN** Add shows "Adding…", and when the cover arrives the book is added with it

#### Scenario: Slow edition pages
- **GIVEN** the reader picked a result whose edition page count takes a moment to arrive
- **WHEN** the reader taps Add at once
- **THEN** the book is added with the edition's page count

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

### Requirement: Lookup prefers the matching edition
When Open Library names the edition that best matches the query, a result SHALL show and fill that edition's title and cover instead of the work's. Without a matched edition, or when it lacks a title or cover, the work's SHALL be used.

#### Scenario: Translation by ISBN
- **GIVEN** an ISBN of a translated edition that Open Library knows
- **WHEN** the reader searches for it and picks the result
- **THEN** the row and the filled Title show the translation's title, and its cover is used, not the original's

#### Scenario: No matched edition
- **WHEN** a result has no matched edition
- **THEN** it shows and fills the work's title and cover as before

### Requirement: A picked result uses its edition's page count
After a pick with Paperback or E-book selected, when the result names a matched edition, Total pages SHALL be replaced by that edition's own page count if Open Library has one. When it has none or the request fails, the first value SHALL stay. With Audiobook selected, no edition details SHALL be requested.

#### Scenario: Edition page count
- **GIVEN** the format is Paperback and a result whose work has a median of 400 pages and whose matched edition has 408
- **WHEN** the reader picks it
- **THEN** Total pages reads 408

#### Scenario: Edition without page count
- **WHEN** the matched edition has no page count, or its details cannot be loaded
- **THEN** Total pages keeps the work's page count

#### Scenario: Audiobook
- **GIVEN** the format is Audiobook
- **WHEN** the reader picks a result with a matched edition
- **THEN** no edition details are requested

### Requirement: Shelf lead lines up with its count
The text beside the shelf's big count ("books this year" and the average) SHALL sit on the count's baseline: its last line SHALL end level with the bottom of the number.

#### Scenario: Lead alignment
- **WHEN** the reader opens the Books tab with rated books this year
- **THEN** the baseline of the last text line is level with the baseline of the count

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

### Requirement: Partial stars filled by area
A partial star SHALL be filled so that the filled part is that share of the star's area, not of its width: a quarter star shows a quarter of the star's area.

#### Scenario: Three quarters
- **GIVEN** a book rated 4.75
- **WHEN** the shelf shows its stars
- **THEN** the fifth star is filled up to 63.4 % of its width, three quarters of its area

### Requirement: Progress line on the book page
The page of a reading, paused or DNF book SHALL show its position as "At", the position, the total and the percent, in pages or, for audiobooks, hours and minutes. The status SHALL be shown by the badge, not repeated in this line.

#### Scenario: DNF audiobook
- **GIVEN** a DNF audiobook of 767 minutes stopped at minute 76
- **THEN** its page says "At 1 h 16 min of 12 h 47 min (10%)"

#### Scenario: Paper book being read
- **GIVEN** a 199-page book at page 116
- **THEN** its page says "At page 116 of 199 (58%)"
