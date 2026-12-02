## ADDED Requirements

### Requirement: Swipe down closes a sheet
The log window, the entry edit sheet and the pause sheet SHALL follow a downward drag that starts on their top strip (the grab bar area) and SHALL close when released past a quarter of the sheet's height or after a quick downward flick. A shorter drag SHALL return the sheet to its place. Closing this way SHALL behave exactly like closing with the button and SHALL save nothing.

#### Scenario: Drag past the threshold
- **GIVEN** the log window is open
- **WHEN** the reader drags its top strip down past a quarter of its height and lets go
- **THEN** the window closes, nothing is saved, and the page behind is where it was

#### Scenario: Short drag
- **WHEN** the reader drags the top strip down a little and lets go
- **THEN** the sheet returns to its place and stays open

#### Scenario: Reopen after a swipe
- **GIVEN** the reader closed the log window by swiping
- **WHEN** the reader opens it again
- **THEN** it opens in its normal place

### Requirement: Swipe from the edge goes back
On the book page and the Reading log, a rightward swipe that starts at the left edge of the screen SHALL do the same as the screen's Back control. Other screens SHALL ignore it, and the add and edit form SHALL ignore it so typed changes are never lost.

#### Scenario: Back from a book
- **GIVEN** the book page of a book being read
- **WHEN** the reader swipes right from the left edge
- **THEN** Home is shown

#### Scenario: Edit form ignores it
- **GIVEN** the edit form with a changed title
- **WHEN** the reader swipes right from the left edge
- **THEN** the form stays with the changed title

### Requirement: Screens slide
Opening the book page or the Reading log SHALL slide the new screen in from the right, and going back from them SHALL slide it out to the right, where the browser supports view transitions. Switching tabs and any other route change SHALL show the new screen at once. With Reduce Motion on, or without support, every change SHALL show the new screen at once. The tab bar SHALL stay still during a slide.

#### Scenario: Open a book
- **WHEN** the reader taps a book on Home
- **THEN** the book page slides in from the right and the tab bar stays still

#### Scenario: Reduce Motion
- **GIVEN** Reduce Motion is on
- **WHEN** the reader opens a book
- **THEN** the book page appears without sliding

### Requirement: Pressed state
Buttons, book cards, list rows, the Back control and the tab bar links SHALL show a pressed state while a finger is on them, on the iPhone as well.

#### Scenario: Hold a card
- **WHEN** the reader holds a finger on a book card on Home
- **THEN** the card shows as pressed until the finger lifts

### Requirement: No accidental selection
A long press on buttons, links, covers, book cards, the grab bar or the tab bar SHALL NOT select text or open the copy or share callout. Text fields, notes and the rest of the page text SHALL stay selectable.

#### Scenario: Long press on the + button
- **WHEN** the reader long-presses the + button
- **THEN** no text is selected and no callout appears

#### Scenario: Typing still works
- **WHEN** the reader taps the note field on a book page
- **THEN** the field takes text as before

### Requirement: Text size follows the iPhone
The app's base text size SHALL follow the iPhone text-size setting, scaled so the default setting gives today's 16 px, and SHALL stay between 16 px and 20 px. It SHALL update when the reader returns to the app after changing the setting.

#### Scenario: Default size
- **GIVEN** the iPhone text size is the default
- **THEN** the app's base text is 16 px

#### Scenario: Larger text
- **GIVEN** the reader chose a larger text size on the iPhone
- **WHEN** the reader opens the app
- **THEN** the text is larger, at most 20 px for the base size, and the layout still fits the screen

### Requirement: Theme before first paint
A Light or Dark theme chosen in Settings SHALL be applied before the app first paints, so the app never shows the other theme while launching.

#### Scenario: Dark on a light phone
- **GIVEN** the reader chose Dark and the phone is in light mode
- **WHEN** the app launches
- **THEN** the first screen is dark from the start
