# Spec Delta

## REMOVED Requirements

### Requirement: Abandon and resume
**Reason**: Replaced by pausing, quitting (DNF) and resuming.
**Migration**: The data already maps abandoned books to DNF; Resume works the same way.

## ADDED Requirements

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
