# Spec Delta

## MODIFIED Requirements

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
