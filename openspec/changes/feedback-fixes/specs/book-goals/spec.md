## MODIFIED Requirements

### Requirement: Finish by
A book being read SHALL offer "Finish by" on its page, below Started and Finished: a date, today or later, chosen with the native date picker, which can be cleared. The date SHALL be kept with the book and be optional. While the date input has focus the page SHALL NOT be re-rendered, so the native picker stays open; the page SHALL refresh once the input loses focus.

#### Scenario: Set a target
- **WHEN** the reader picks 31 Dec on a reading book
- **THEN** the book keeps that date and the page shows it

#### Scenario: Clear a target
- **WHEN** the reader clears the date
- **THEN** the book has no target

#### Scenario: Only while reading
- **GIVEN** a paused, DNF or read book
- **THEN** its page offers no Finish by

#### Scenario: Past date refused
- **WHEN** a date before today is entered
- **THEN** a message is shown and the target is unchanged

#### Scenario: Picker stays open
- **WHEN** the reader taps the empty Finish by field and the system picker selects a date while the field has focus
- **THEN** the date is saved, the field stays in place, and the daily amount appears once the field loses focus
