## ADDED Requirements

### Requirement: Clear of the status bar
Every screen SHALL start at least 2rem below the top safe area, and the area under the status bar SHALL show the page colour, never content scrolled beneath it.

#### Scenario: Scroll up on iPhone
- **GIVEN** the app runs from the home screen
- **WHEN** the reader scrolls a long screen up
- **THEN** the status bar area stays the page colour and the first content at rest starts clear of it

### Requirement: Tab bar edge stays visible
The floating tab bar SHALL have a visible outline, and where the browser supports it a frosted background that blurs the content behind it, so its edge is clear over cards in light and dark.

#### Scenario: Over a card in dark mode
- **GIVEN** dark mode and a book card scrolled under the tab bar
- **THEN** the tab bar's edge is still visible

### Requirement: Phone-style details
Numbers in the app SHALL NOT turn into phone links, and number fields SHALL show Done on the keyboard's return key.

#### Scenario: Type a page
- **WHEN** the reader taps the page field in the log window
- **THEN** the number keyboard shows Done
