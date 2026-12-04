## ADDED Requirements

### Requirement: Finish by when adding a book
The add form SHALL offer an optional "Finish by" date, today or later, chosen with the native date picker. A date entered SHALL be kept with the new book as its target, after the same validation as on the book page, and an empty field SHALL leave the book without one. The edit form SHALL NOT offer it and SHALL keep the book's target as it is. A book added with a target SHALL show its daily amount on Today right away.

#### Scenario: Add with a target
- **WHEN** the reader adds a 300-page book with Finish by 10 days ahead
- **THEN** the book keeps that target and Today shows its "Today 0 / 30 pages" line with the date

#### Scenario: Add without a target
- **WHEN** the reader leaves Finish by empty
- **THEN** the book has no target

#### Scenario: Past date refused
- **WHEN** the reader submits a date before today
- **THEN** a message is shown and the book is not added

#### Scenario: Edit keeps the target
- **GIVEN** a book with a target
- **WHEN** the reader edits its title and saves
- **THEN** the target is unchanged
