## ADDED Requirements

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
