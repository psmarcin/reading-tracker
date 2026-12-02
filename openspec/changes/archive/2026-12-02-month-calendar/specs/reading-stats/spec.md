## ADDED Requirements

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
