## ADDED Requirements

### Requirement: Pause until a date
The pause sheet SHALL offer "Until a date" with the native date picker, limited to tomorrow or later. Choosing a date SHALL pause the book with that return date, and the book SHALL return on that day like the other pauses. A date before tomorrow SHALL be refused with a message and change nothing.

#### Scenario: Pick a date
- **GIVEN** today is 2 Dec
- **WHEN** the reader pauses a book until 20 Dec
- **THEN** the book is paused, its page says it returns on 20 Dec, and it is back on Home on 20 Dec

#### Scenario: Today refused
- **WHEN** the reader picks today
- **THEN** a message is shown and the book stays reading
