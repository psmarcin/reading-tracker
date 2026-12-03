# reading-stats Specification

## Purpose

Gives the reader a simple view of how much they have read over time, across all their books.

## Requirements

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

### Requirement: Last 7 days on the home screen
Below Currently Reading the home screen SHALL show today's goal progress (percent and what counted), the streak, and the last 7 days as dots: met, not met, an unlogged yesterday marked open, and today highlighted. Tapping a day SHALL open the log window for that day.

#### Scenario: Yesterday not logged yet
- **GIVEN** goal met on five of the six days before yesterday and nothing since
- **WHEN** the reader opens the app
- **THEN** five dots are met, yesterday is marked open and today shows 0% of the goal

#### Scenario: Tap a day
- **WHEN** the reader taps the dot for three days ago
- **THEN** the log window opens for that date

### Requirement: Streak figures on stats
The stats screen SHALL show the current streak and the longest streak.

#### Scenario: Both shown
- **GIVEN** a current streak of 5 and a longest streak of 20
- **THEN** the stats screen shows both numbers

### Requirement: Estimated finish per book
The stats screen SHALL list each book in progress with an estimated finish date from its recent pace, or "no recent reading" when there is too little to go on. Pace SHALL be pages read in that book over the last 14 days divided by 14. No estimate SHALL be shown with fewer than 3 reading days in that window or when it is more than 60 days away.

#### Scenario: Estimate
- **GIVEN** a book with 204 pages left and 350 pages read in it over the last 14 days on 1 Dec
- **THEN** its estimated finish is 10 Dec

#### Scenario: Too far to be useful
- **GIVEN** a book with 652 pages left and 20 pages read in it over the last 14 days
- **THEN** no estimate is shown

### Requirement: Period switch
The stats screen SHALL offer Day, Week (Monday to Sunday), Month and Year, defaulting to Week and the current period. Previous and next buttons SHALL move one period at a time; next SHALL be disabled when the shown period contains today, and previous SHALL be disabled when the shown period starts on or before the first entry. The choice SHALL reset when the reader leaves Stats.

#### Scenario: Default
- **WHEN** the reader opens Stats
- **THEN** Week is selected and shows the current Monday-to-Sunday week

#### Scenario: Move back
- **GIVEN** entries since September and today in December
- **WHEN** the reader selects Month and taps previous
- **THEN** November is shown and next is enabled

#### Scenario: Never into the future
- **GIVEN** the current period is shown
- **THEN** next is disabled

#### Scenario: Switch keeps the place
- **GIVEN** a past week shown
- **WHEN** the reader selects Month
- **THEN** the month of that week's last day is shown

### Requirement: Period figures
For the selected period the stats screen SHALL show pages read (paper and e-books), audiobook minutes listened, minutes spent (the sum of entry minutes), the number of days the goal was met out of the days in the period up to today, and the books finished in the period with their covers.

#### Scenario: Week figures
- **GIVEN** this week 30 pages of a paper book on Monday and 20 minutes of an audiobook on Tuesday, each meeting the goal
- **THEN** the week shows 30 pages, 20 minutes listened and 2 days with the goal met

#### Scenario: Days so far
- **GIVEN** it is Wednesday and the goal was met on Monday
- **THEN** the week shows 1 of 3 days

#### Scenario: Books finished
- **GIVEN** two books finished in November and one in December
- **WHEN** the reader views November
- **THEN** two covers are shown with a count of 2

### Requirement: Period chart
The stats screen SHALL chart the selected period: Week as seven day bars, Month as one bar per day, Year as twelve month bars, and Day as that day's entries with book, pages or minutes listened, and minutes spent. Pages of paper and e-books and minutes listened to audiobooks SHALL be separate series, each scaled to its own maximum; the minutes series is shown only when the period has audiobook minutes. Today's bar SHALL be highlighted.

#### Scenario: Week bars
- **WHEN** the reader views a week
- **THEN** seven bars are shown with weekday initials

#### Scenario: Month bars
- **GIVEN** the month of December
- **THEN** 31 bars are shown

#### Scenario: Year bars
- **WHEN** the reader views a year
- **THEN** twelve bars are shown, one per month

#### Scenario: Day entries
- **GIVEN** two entries on the selected day
- **THEN** both are listed with their book and amount

#### Scenario: Audio series
- **GIVEN** a week with audiobook minutes
- **THEN** a second series of minutes is shown below the pages

### Requirement: Reading versus listening
The stats screen SHALL show, for the selected period, pages and audiobook minutes side by side with the number of days with each out of the days in the period, and a split bar dividing in the ratio of those two day counts. Pages and minutes SHALL NOT be converted into one another.

#### Scenario: Split
- **GIVEN** four days with pages and one day with audiobook minutes in a week
- **THEN** the split shows 4 days of reading and 1 day of listening and the bar is divided 4 to 1

### Requirement: Top genres and authors
For Month and Year the stats screen SHALL list the top genres and top authors among the books finished in the period, with the number of books, ignoring books without that field.

#### Scenario: Year genres
- **GIVEN** three fantasy books and one crime book finished this year
- **WHEN** the reader views Year
- **THEN** Fantasy is listed with 3 above Crime with 1

#### Scenario: Not on Day and Week
- **WHEN** the reader views Week
- **THEN** no genre or author list is shown

### Requirement: Month calendar
In Month view the stats screen SHALL show a Monday-to-Sunday calendar of the month above the chart, one cell per day. Each day up to today SHALL show its goal state: met (filled), some reading under the goal (outlined) or nothing (plain). Later days SHALL be faded and not tappable, and today SHALL be marked.

#### Scenario: Goal days of a month
- **GIVEN** in December the goal was met on the 1st and 2nd and 5 pages under the goal were read on the 3rd
- **WHEN** the reader views December in Month view
- **THEN** the 1st and 2nd are filled, the 3rd is outlined and the other days up to today are plain

#### Scenario: First weekday
- **GIVEN** a month whose 1st is a Wednesday
- **THEN** the 1st sits under W, with two empty places before it

#### Scenario: Future days
- **GIVEN** the current month and today is the 2nd
- **THEN** the days from the 3rd are faded and cannot be tapped

#### Scenario: Only in Month view
- **WHEN** the reader views a week, a day or a year
- **THEN** no calendar is shown

### Requirement: Open a day from the calendar
Tapping a day up to today in the month calendar SHALL switch Stats to Day view for that date, showing that day's entries. Selecting Month again SHALL show that day's month.

#### Scenario: Tap a day
- **GIVEN** two entries on 14 November
- **WHEN** the reader views November in Month view and taps 14
- **THEN** Day view shows 14 November with both entries

#### Scenario: Back to the month
- **GIVEN** Day view of 14 November opened from the calendar
- **WHEN** the reader selects Month
- **THEN** November is shown
