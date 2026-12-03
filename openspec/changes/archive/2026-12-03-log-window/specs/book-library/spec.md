# Spec Delta

## MODIFIED Requirements

### Requirement: Finish a book
The system SHALL show a three-card recap when a saved page equals total pages or Finished is tapped (log window or book page): "Finished" with a "Not finished yet" way out; the numbers (days, pages, pages per day, best day, reading days, nth book of the year); an optional rating with the finish date and "Done". Only "Done" finishes the book. The finish date defaults to the entry date, or the last entry date when finished manually, and is editable.

#### Scenario: Last page logged
- **WHEN** the reader saves page 662 of 662 for yesterday and goes through the recap
- **THEN** the book moves to Read with yesterday as finish date

#### Scenario: Declines the prompt
- **WHEN** the reader saves the last page and chooses "Not finished yet"
- **THEN** the entry is saved and the book stays in progress

#### Scenario: Manual finish
- **WHEN** the reader marks a book at page 640 of 662 as finished and taps Done
- **THEN** the book moves to Read with the date of its last entry as finish date

#### Scenario: Recap numbers
- **GIVEN** a 662-page book first logged 19 days before its finish with reading on 17 of those days
- **THEN** the recap shows 19 days, 662 pages, about 35 a day and 17 reading days

#### Scenario: Finished from the log window
- **GIVEN** the log window open with page 650 of 662 typed
- **WHEN** the reader taps Finished
- **THEN** page 650 is saved for the selected day and the recap opens with that day as finish date
