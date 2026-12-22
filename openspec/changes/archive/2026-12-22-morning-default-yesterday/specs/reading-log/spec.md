## MODIFIED Requirements

### Requirement: Date selection
The log window SHALL default to Yesterday before 12:00 local time and Today from 12:00 on; an entry the book already has for yesterday SHALL NOT change this, since a session before bed is often logged only the next morning. The days are offered as Yesterday, Today and Other chips, where Other opens the native date picker; future dates SHALL NOT be selectable: picking one SHALL keep the day that was selected and say "Pick today or an earlier day." When the window is opened from a day bar, that day SHALL be preset.

#### Scenario: Morning open
- **WHEN** the reader opens the log window at 08:00
- **THEN** Yesterday is selected

#### Scenario: Morning open, yesterday already logged
- **GIVEN** a book with an entry for yesterday
- **WHEN** the reader opens its log window at 08:00
- **THEN** Yesterday is selected

#### Scenario: Future date
- **GIVEN** the log window with Yesterday selected
- **WHEN** the reader picks tomorrow in the date picker
- **THEN** Yesterday stays selected and the window says "Pick today or an earlier day."

#### Scenario: Afternoon open
- **WHEN** the reader opens the log window at 15:00
- **THEN** Today is selected

#### Scenario: Older date
- **WHEN** the reader picks a date three days ago and saves a page
- **THEN** the entry is stored for that date

#### Scenario: Opened from a day bar
- **WHEN** the reader taps the bar for Monday 30 Nov
- **THEN** the window asks which book, then opens with Monday 30 Nov selected and saves for that date
