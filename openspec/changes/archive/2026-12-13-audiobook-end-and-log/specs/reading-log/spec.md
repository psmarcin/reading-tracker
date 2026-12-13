## ADDED Requirements

### Requirement: Book at the end on Home
A reading book whose position equals its total SHALL show "At the end · tap to finish" on its Home row in place of the amount left and the estimate, and tapping that row SHALL open the finish sheet instead of the log window. The book SHALL stay reading until the reader taps Done on the finish sheet.

#### Scenario: Audiobook listened to the end
- **GIVEN** a reading audiobook of 5 h 39 min with an entry at 5 h 39 min
- **THEN** its Home row shows "At the end · tap to finish" and no "0 h 00 min left"

#### Scenario: Tap opens the finish sheet
- **WHEN** the reader taps that row
- **THEN** the finish sheet opens for that book

#### Scenario: Not finished yet
- **WHEN** the reader closes the finish sheet with Not finished yet
- **THEN** the book stays in Reading now with the same prompt

### Requirement: Audiobook times in the book page log
The log on an audiobook's book page SHALL title the position column "At", show each position as hours and minutes and the Read column in minutes. Tapping an audiobook row SHALL open the entry sheet with hours and minutes fields, as in the Calendar. Paper and e-book rows SHALL keep the page column and the inline editor.

#### Scenario: Audiobook log
- **GIVEN** an audiobook with entries at 316 and 339 minutes on consecutive days
- **THEN** the later row shows "5 h 39 min" under "At" and "+23 min" under Read

#### Scenario: Editing an audiobook row
- **WHEN** the reader taps that row
- **THEN** the entry sheet opens with 5 h and 39 min
