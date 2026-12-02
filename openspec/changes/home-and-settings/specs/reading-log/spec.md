# Spec Delta

## MODIFIED Requirements

### Requirement: In-progress books on the home screen
The home screen SHALL start with Currently Reading: a horizontal, swipeable row with one card per reading book, most recently logged first, showing cover, title, format and percent, plus pages left and an estimate when the book has recent reading. Tapping a card SHALL open the log window for that book.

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
