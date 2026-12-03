# Spec Delta

## MODIFIED Requirements

### Requirement: In-progress books on the home screen
The home screen SHALL start with Currently Reading: a horizontal, swipeable row with one card per reading book, most recently logged first, showing cover, title, format and percent, plus pages left and an estimate when the book has recent reading. A book with a Finish by target SHALL also show the daily amount needed, or "Target passed". Tapping a card SHALL open the log window for that book.

#### Scenario: Two books in progress
- **GIVEN** two reading books, the second logged more recently
- **WHEN** the reader opens the app
- **THEN** the row shows the second book first

#### Scenario: Estimate shown
- **GIVEN** a book with 204 pages left and 25 pages a day of recent reading
- **THEN** its card shows "204 left · about 9 days"

#### Scenario: No recent reading
- **GIVEN** a book with no pages read in the last 14 days, fewer than 3 reading days in them, or an estimate over 60 days
- **THEN** its card shows pages left without an estimate

#### Scenario: Target on the card
- **GIVEN** a reading book with 180 pages left and a target 10 days ahead including today
- **THEN** its card also shows "18 pages a day to finish by" followed by the date
