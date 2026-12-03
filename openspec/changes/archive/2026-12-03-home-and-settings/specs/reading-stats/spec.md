# Spec Delta

## MODIFIED Requirements

### Requirement: Last 7 days on the home screen
Below Currently Reading the home screen SHALL show today's goal progress (percent and what counted), the streak, and the last 7 days as dots: met, not met, an unlogged yesterday marked open, and today highlighted. Tapping a day SHALL open the log window for that day.

#### Scenario: Yesterday not logged yet
- **GIVEN** goal met on five of the six days before yesterday and nothing since
- **WHEN** the reader opens the app
- **THEN** five dots are met, yesterday is marked open and today shows 0% of the goal

#### Scenario: Tap a day
- **WHEN** the reader taps the dot for three days ago
- **THEN** the log window opens for that date

### Requirement: Totals
The stats screen SHALL show total pages read this week (Monday to Sunday), this month, this year and all time, counting paper and e-books only. The home screen SHALL show today's goal progress and the streak instead of tiles.

#### Scenario: Week boundary
- **GIVEN** 30 pages read last Sunday and 20 pages read this Monday
- **WHEN** the reader views totals on Monday
- **THEN** this week shows 20

#### Scenario: Home tiles
- **GIVEN** 6 pages read today against a 10-page goal and a 12-day streak
- **THEN** home shows 60% of today's goal and a 12-day streak

#### Scenario: Audiobooks are not pages
- **GIVEN** 20 pages of a paperback and 30 minutes of an audiobook today
- **THEN** today's page total is 20
