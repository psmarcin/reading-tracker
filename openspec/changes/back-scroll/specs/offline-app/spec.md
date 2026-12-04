## ADDED Requirements

### Requirement: Scroll on Back
The app SHALL restore scroll positions itself, with the browser's own scroll restoration off, so the screen being left never jumps before the next one shows. Leaving a pushed screen for a tab screen SHALL return the tab screen to the scroll position it had when it was left; any other route change SHALL start at the top.

#### Scenario: Back to the Books list
- **WHEN** the reader scrolls the Books list, opens a book and goes Back
- **THEN** the Books list shows at the position it was left at, and the book page did not move before the list appeared

#### Scenario: Opening a screen
- **WHEN** the reader opens a book page or switches tabs
- **THEN** the new screen starts at the top
