## ADDED Requirements

### Requirement: Audiobook log window has no minutes or timer
The log window for an audiobook SHALL show only the position, shortcuts and date; it SHALL NOT show a Minutes field or a timer. Saving SHALL store the entry with `minutes: null`, and the day's goal share SHALL come from the position change. Paper and e-book SHALL keep the Minutes field and the timer.

#### Scenario: Audiobook window
- **WHEN** the reader opens the log window on an audiobook
- **THEN** there is no Minutes field and no Start timer button

#### Scenario: Audiobook save
- **WHEN** the reader saves a new position on an audiobook
- **THEN** the entry has `minutes: null` and counts its position change in minutes toward the goal

#### Scenario: Paper keeps both
- **WHEN** the reader opens the log window on a paper book
- **THEN** the Minutes field and Start timer are shown

### Requirement: Minutes in the book page log
The log on the book page SHALL show the minutes spent for an entry in a Min column when they were entered, for paper and e-book. An audiobook's log SHALL NOT repeat them, since its Read column is minutes.

#### Scenario: Entered minutes
- **GIVEN** a paper book entry logged with 13 minutes
- **THEN** its row in the book page log shows 13 in the Min column

#### Scenario: No minutes
- **GIVEN** an entry logged without minutes
- **THEN** its Min cell is empty
