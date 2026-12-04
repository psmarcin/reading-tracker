# reading-stats Specification

## Purpose

Gives the reader a simple view of how much they have read over time, across all their books.

## Requirements

### Requirement: Last 7 days on the home screen
Below Currently Reading the home screen SHALL show today's goal progress (percent and what counted), the streak, and the last 7 days as dots: met, not met, an unlogged yesterday marked open, and today highlighted. Tapping a day SHALL open the log window for that day.

#### Scenario: Yesterday not logged yet
- **GIVEN** goal met on five of the six days before yesterday and nothing since
- **WHEN** the reader opens the app
- **THEN** five dots are met, yesterday is marked open and today shows 0% of the goal

#### Scenario: Tap a day
- **WHEN** the reader taps the dot for three days ago
- **THEN** the log window opens for that date

### Requirement: Home goal progress
The home screen SHALL show today's goal progress and the streak. Audiobook minutes SHALL NOT count as pages in any page total.

#### Scenario: Home tiles
- **GIVEN** 6 pages read today against a 10-page goal and a 12-day streak
- **THEN** home shows 60% of today's goal and a 12-day streak

#### Scenario: Audiobooks are not pages
- **GIVEN** 20 pages of a paperback and 30 minutes of an audiobook today
- **THEN** today's page total is 20
