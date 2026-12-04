## MODIFIED Requirements

### Requirement: Finish a book
The system SHALL show one finish sheet when a saved page equals total pages or Finished is tapped (log window or book page). The sheet SHALL show the book's cover and title, an optional rating, an optional note, the finish date and "Done", with "Not finished yet" as a way out. Only "Done" finishes the book. The finish date defaults to the entry date, or the last entry date when finished manually, and is editable. The sheet SHALL NOT show reading statistics for the book.

#### Scenario: Last page logged
- **WHEN** the reader saves page 662 of 662 for yesterday and taps Done in the finish sheet
- **THEN** the book moves to Read with yesterday as finish date

#### Scenario: Declines the prompt
- **WHEN** the reader saves the last page and chooses "Not finished yet", or dismisses the sheet
- **THEN** the entry is saved and the book stays in progress

#### Scenario: Manual finish
- **WHEN** the reader marks a book at page 640 of 662 as finished and taps Done
- **THEN** the book moves to Read with the date of its last entry as finish date

#### Scenario: Recap numbers
- **GIVEN** a 662-page book first logged 19 days before its finish
- **THEN** the finish sheet shows no days, pages per day, best day or reading-days figures

#### Scenario: One sheet
- **WHEN** the reader taps Finish on a book's page
- **THEN** a single sheet shows rating, note, finish date and Done, with no earlier step to tap through

#### Scenario: Finished from the log window
- **GIVEN** the log window open with page 650 of 662 typed
- **WHEN** the reader taps Finished
- **THEN** page 650 is saved for the selected day and the finish sheet opens with that day as finish date

### Requirement: Rate a finished book
The finish sheet and the page of a read book SHALL offer an optional rating from 0.25 to 5 stars in steps of a quarter: tapping a star sets that whole number, then +¼, +½ or +¾ refine it. The rating SHALL be changeable later on the book page, and the shelf SHALL show it as partial stars.

#### Scenario: Rating at finish
- **WHEN** the reader picks 4 stars and adds +¼ in the finish sheet
- **THEN** the book is rated 4.25 and the shelf shows four and a quarter stars

#### Scenario: Skipping the rating
- **WHEN** the reader finishes without a rating
- **THEN** the shelf shows the book without a rating

## REMOVED Requirements

### Requirement: Audiobook recap numbers
**Reason**: The finish flow no longer shows statistics, so there is no Listened figure to word for audiobooks. Finishing an audiobook still credits the missing minutes (requirement "Finish logs the rest").
**Migration**: None; no data is affected.
