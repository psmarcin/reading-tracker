## MODIFIED Requirements

### Requirement: First run
With no book being read, the home screen SHALL show the empty 7-day card and one invitation, with an "Add book" button, to add the book the reader is reading now. Today SHALL NOT show an Add book button otherwise.

#### Scenario: Empty app
- **GIVEN** no books
- **WHEN** the reader opens the app
- **THEN** the reader sees the empty week and an "Add book" button

#### Scenario: Books in progress
- **GIVEN** a book being read
- **THEN** Today shows no Add book button

## ADDED Requirements

### Requirement: Add book from the Books tab
The Books tab SHALL show an "Add book" button, at least 44px high, in its heading row (heading left, button right). It SHALL open the add form.

#### Scenario: Add from Books
- **WHEN** the reader taps "Add book" on the Books tab
- **THEN** the add form opens
