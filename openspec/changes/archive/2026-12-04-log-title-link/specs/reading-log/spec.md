## ADDED Requirements

### Requirement: Log window links to the book
The log window header (cover, title and position line) SHALL be a link to that book's page. Following it SHALL close the log window and open the book page.

#### Scenario: Open the book from the log window
- **GIVEN** the log window is open for a book
- **WHEN** the reader taps its cover or title
- **THEN** the log window closes and the book page opens, and Back returns to the previous screen
