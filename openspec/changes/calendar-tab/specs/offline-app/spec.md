# Spec Delta

## MODIFIED Requirements

### Requirement: Swipe from the edge goes back
On the book page, a rightward swipe that starts at the left edge of the screen SHALL do the same as the screen's Back control. Other screens SHALL ignore it, and the add and edit form SHALL ignore it so typed changes are never lost.

#### Scenario: Back from a book
- **GIVEN** the book page of a book being read
- **WHEN** the reader swipes right from the left edge
- **THEN** Home is shown

#### Scenario: Edit form ignores it
- **GIVEN** the edit form with a changed title
- **WHEN** the reader swipes right from the left edge
- **THEN** the form stays with the changed title

### Requirement: Screens slide
Opening the book page SHALL slide the new screen in from the right, and going back from it SHALL slide it out to the right, where the browser supports view transitions. Switching tabs and any other route change SHALL show the new screen at once. With Reduce Motion on, or without support, every change SHALL show the new screen at once. The tab bar SHALL stay still during a slide.

#### Scenario: Open a book
- **WHEN** the reader taps a book on Home
- **THEN** the book page slides in from the right and the tab bar stays still

#### Scenario: Reduce Motion
- **GIVEN** Reduce Motion is on
- **WHEN** the reader opens a book
- **THEN** the book page appears without sliding
