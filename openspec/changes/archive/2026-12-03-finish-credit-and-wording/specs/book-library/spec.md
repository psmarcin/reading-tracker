## MODIFIED Requirements

### Requirement: Start and finish dates
A book's page SHALL show Started, taken from its first logged day unless changed, and Finished for read books. Either date SHALL be changeable with the native date picker; Started cannot be after the first logged day nor after Finished, and Finished cannot be before the last logged day. Clearing Started on a book with logged days SHALL keep the field open and say that Started follows the first logged day. Saving Finished on a read book whose last logged position is below its total SHALL also log the rest of the book on that date, as finishing does, and say how much was counted; saving it with nothing missing SHALL only save the date.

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

#### Scenario: Credit the rest of an old finished book
- **GIVEN** a read book at page 640 of 662 with Finished 1 Dec
- **WHEN** the reader taps Change and Save on Finished
- **THEN** 22 pages count on 1 Dec and a message says "Counted the last 22 pages on 1 Dec"

#### Scenario: Nothing missing
- **GIVEN** a read book whose last position is its total
- **WHEN** the reader saves Finished
- **THEN** only the date is saved and no pages are added
