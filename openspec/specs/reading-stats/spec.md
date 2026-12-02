# reading-stats Specification

## Purpose

Gives the reader a simple view of how much the reader has read over time, across all their books.

## Requirements

### Requirement: Totals
The stats screen SHALL show total pages read this week (Monday to Sunday), this month, this year and all time. The home screen SHALL show tiles for pages read today, the current streak and days read this year.

#### Scenario: Week boundary
- **GIVEN** 30 pages read last Sunday and 20 pages read this Monday
- **WHEN** the reader views totals on Monday
- **THEN** this week shows 20

#### Scenario: Home tiles
- **GIVEN** nothing read today, a 12-day streak and 287 reading days this year
- **THEN** the tiles show 0, 12 and 287

### Requirement: Last 7 days on the home screen
The home screen SHALL lead with a card showing total pages read in the last 7 days ending today, a one-line status, and one bar per day with its weekday initial and pages; today SHALL be highlighted, an unlogged yesterday SHALL be marked open, and tapping a day SHALL open the log sheet for that day.

#### Scenario: Yesterday not logged yet
- **GIVEN** reading on five of the six days before yesterday and nothing since
- **WHEN** the reader opens the app
- **THEN** five bars are filled, yesterday is marked open and the status invites logging it

#### Scenario: Tap a day
- **WHEN** the reader taps the bar for three days ago
- **THEN** the log sheet opens for that date

### Requirement: Streak figures on stats
The stats screen SHALL show the current streak and the longest streak.

#### Scenario: Both shown
- **GIVEN** a current streak of 5 and a longest streak of 20
- **THEN** the stats screen shows both numbers

### Requirement: Pages per week chart
The stats screen SHALL show pages read per Monday-to-Sunday week for the last 12 weeks, the current week highlighted, with the current week total, and the change of the last full week against the first week when both have reading.

#### Scenario: Twelve weeks
- **GIVEN** reading in each of the last 12 weeks
- **THEN** twelve bars are shown, the last one highlighted and labelled with this week's total

#### Scenario: Week just started
- **GIVEN** it is Tuesday morning with nothing read this week
- **THEN** the headline shows 0 this week and the change compares last week with the first week

### Requirement: Month calendar
The stats screen SHALL show a month as a calendar where each day with reading is filled with an intensity that grows with pages read, and SHALL state how many days of the month had reading and the pages read in it. It SHALL open on the current month, and previous and next buttons SHALL switch months, from the month of the first entry up to the current month.

#### Scenario: Partial month
- **GIVEN** reading on 3 of the first 4 days of the month
- **THEN** three days are filled and the calendar says "3 of 4 days"

#### Scenario: Previous month
- **GIVEN** entries since September and today in December
- **WHEN** the reader taps the previous-month button
- **THEN** the calendar shows November with its reading days out of 30, and next is enabled

#### Scenario: Limits
- **GIVEN** the calendar on the current month
- **THEN** next is disabled, and previous is disabled once the month of the first entry is shown

### Requirement: Estimated finish per book
The stats screen SHALL list each book in progress with an estimated finish date from its recent pace, or "no recent reading" when there is too little to go on. Pace SHALL be pages read in that book over the last 14 days divided by 14. No estimate SHALL be shown with fewer than 3 reading days in that window or when it is more than 60 days away.

#### Scenario: Estimate
- **GIVEN** a book with 204 pages left and 350 pages read in it over the last 14 days on 1 Dec
- **THEN** its estimated finish is 10 Dec

#### Scenario: Too far to be useful
- **GIVEN** a book with 652 pages left and 20 pages read in it over the last 14 days
- **THEN** no estimate is shown
