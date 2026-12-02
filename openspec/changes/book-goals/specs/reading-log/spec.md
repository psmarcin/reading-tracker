# Spec Delta

## MODIFIED Requirements

### Requirement: In-progress books on the home screen
The home screen SHALL list each book with status reading, most recently logged first, with its cover, title, percent, progress bar, pages left and, when the book has recent reading, an estimated number of days to finish. A book with a Finish by target SHALL also show the daily amount needed, or "Target passed". Tapping a book SHALL open the log sheet with that book focused.

#### Scenario: Two books in progress
- **GIVEN** two reading books, the second logged more recently
- **WHEN** the reader opens the app
- **THEN** both books are listed with the second book first

#### Scenario: Estimate shown
- **GIVEN** a book with 204 pages left and 25 pages a day of recent reading
- **THEN** it shows "204 left · done in about 9 days"

#### Scenario: No recent reading
- **GIVEN** a book with no pages read in the last 14 days, fewer than 3 reading days in them, or an estimate over 60 days
- **THEN** it shows pages left without an estimate

#### Scenario: Target on the card
- **GIVEN** a reading book with 180 pages left and a target 10 days ahead including today
- **THEN** its card also shows "18 pages a day to finish by" followed by the date
