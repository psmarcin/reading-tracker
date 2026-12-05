## ADDED Requirements

### Requirement: Slide waits for the scroll to settle
Before a slide places the screens, the app SHALL wait until the page's scroll holds for two frames, at most 150 ms after the route change, and then read it, so a scroll still settling when Back is tapped does not misplace either screen.

#### Scenario: Back right after a scroll
- **WHEN** the book page's scroll changes just after the reader taps Back
- **THEN** the slide starts once the scroll holds, and every frame shows the list at its saved place, never offset by the late scroll
