# Spec Delta

## ADDED Requirements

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

## REMOVED Requirements

### Requirement: Pages per week chart
**Reason**: Replaced by the period chart, which shows pages per day for a week and per month for a year.
**Migration**: Use Week and Year in the period switch.

### Requirement: Month calendar
**Reason**: Replaced by the Month view of the period chart, which shows the same days as bars.
**Migration**: Use Month in the period switch; previous and next move between months.
