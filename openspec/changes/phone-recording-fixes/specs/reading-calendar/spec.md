## ADDED Requirements

### Requirement: Entry window opens without the keyboard
Opening the entry window SHALL NOT focus a text field, so the phone keyboard stays down until the reader taps a field.

#### Scenario: Open an entry
- **WHEN** the reader taps an entry in the day panel or the Reading log
- **THEN** the entry window opens with focus on the window itself and no keyboard

### Requirement: Unbroken goal band
In Goal view the band of a run SHALL be one even colour, with no lines between its days.

#### Scenario: A full week met
- **GIVEN** the goal was met on every day of a week
- **THEN** the band shows no line between two days
