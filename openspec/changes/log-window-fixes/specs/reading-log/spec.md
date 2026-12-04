## ADDED Requirements

### Requirement: One step per tap on touch screens
A single tap on a log window stepper SHALL change the position by exactly one page or minute, whatever order the device fires its pointer events in.

#### Scenario: Tap + on a phone
- **GIVEN** the log window shows page 100
- **WHEN** the reader taps + once
- **THEN** the page shows 101

### Requirement: Cleared minutes stay empty
Once the reader edits the Minutes field in the log window, including clearing it, the app SHALL NOT fill it with the estimate again while that window is open. An empty field SHALL save no minutes.

#### Scenario: Delete the estimate
- **GIVEN** the Minutes field shows the estimate 33
- **WHEN** the reader deletes both digits
- **THEN** the field stays empty
