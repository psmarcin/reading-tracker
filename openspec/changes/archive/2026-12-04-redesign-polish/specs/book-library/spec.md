## ADDED Requirements

### Requirement: Finish sheet opens without a focus ring
When the finish sheet opens, focus SHALL be on the sheet itself, not on a control, so no focus ring is drawn on open. Moving focus with the keyboard SHALL still reach every control, each showing its focus ring.

#### Scenario: Open by tap
- **WHEN** the reader taps Finish on a book's page
- **THEN** the sheet opens with no ring on the close button or any other control

#### Scenario: Keyboard
- **GIVEN** the finish sheet is open
- **WHEN** the reader presses Tab
- **THEN** focus moves to a control in the sheet and its ring shows
