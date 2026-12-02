## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: To read status
**Reason**: Replaced by "Saved To read books": new books can no longer be added as To read.
**Migration**: Books already saved as To read keep that status; see "Saved To read books".

### Requirement: To read on the Shelf
**Reason**: The pile with a large Start per book cluttered the Shelf and was little used.
**Migration**: Books saved as To read are listed in the Paused fold as "not started" with Start.

## ADDED Requirements

### Requirement: Finish logs the rest
When the book's last position is below its total, "Add to shelf" SHALL also save an entry at the total on the finish date, so the remaining pages or minutes count toward that day's goal, streak and stats. Nothing is added when the book is already at its total.

#### Scenario: Rest counts on the finish day
- **GIVEN** a paperback at page 640 of 662, last logged yesterday, and nothing logged today
- **WHEN** the reader finishes it with today as finish date
- **THEN** today shows 22 pages read and counts toward today's goal and streak

#### Scenario: Already at the end
- **WHEN** the reader saves page 662 of 662 and adds the book to the shelf
- **THEN** no second entry is saved

### Requirement: Audiobook recap numbers
For an audiobook the finish recap SHALL show time listened and time per day in hours and minutes, labelled Listened, never pages.

#### Scenario: Audiobook finished right after adding
- **GIVEN** an audiobook of 5 h 59 min added today with nothing logged
- **WHEN** the reader finishes it today
- **THEN** the recap shows Listened 5 h 59 min, and today shows 359 min listened

### Requirement: Back from a book page
Back on a book's page SHALL return to the screen the reader came from (Today, Shelf, Stats or the Reading log). When the page was opened directly, Back SHALL go to Today for a reading book and to the Shelf otherwise. The edge swipe SHALL do the same.

#### Scenario: Back to the Shelf
- **GIVEN** a reading book
- **WHEN** the reader opens it from the Shelf and taps Back
- **THEN** the Shelf is shown

### Requirement: Saved To read books
The add form SHALL NOT offer To read; every new book is Currently Reading. A book already saved as To read SHALL stay valid, SHALL NOT appear on Home, in the log window's book list, in goals, in stats or in the shelf summary until it is started, and SHALL be listed in the Shelf's Paused fold as "not started" with Start.

#### Scenario: Add form
- **WHEN** the reader opens Add book
- **THEN** there is no Reading now / To read choice and the added book is reading

#### Scenario: Old To read book
- **GIVEN** a book saved as To read and one paused book
- **THEN** Paused (2) lists it as not started with Start
