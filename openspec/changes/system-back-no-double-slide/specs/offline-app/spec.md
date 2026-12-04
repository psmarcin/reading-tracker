## ADDED Requirements

### Requirement: No second slide after a system back
When the system already animated a back navigation (the back swipe), or no tap in the app started it, the app SHALL show the previous screen at once without its own slide. A Back tap or the edge strip SHALL still slide.

#### Scenario: System back swipe
- **GIVEN** a month page opened from Goals
- **WHEN** the reader goes back with the system back swipe
- **THEN** Goals shows once, without a second slide

#### Scenario: Back control
- **GIVEN** a month page opened from Goals
- **WHEN** the reader taps Back
- **THEN** the month page slides out to the right
