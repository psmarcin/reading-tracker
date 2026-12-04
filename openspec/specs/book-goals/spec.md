# book-goals Specification

## Purpose

Lets the reader set monthly and yearly targets for finished books and a finish-by date per book, and shows the progress and the daily amount needed to reach them.

## Requirements

### Requirement: Progress on Home
Under the streak card the Today screen SHALL show, for each goal that is on, how many books were finished in the current month or year against the goal, with a thin progress bar. Each of these rows SHALL be a link to where the goals are set (Settings for now). A yearly goal that is reached SHALL read "Goal reached". Today SHALL show nothing for goals that are off.

#### Scenario: Both goals on
- **GIVEN** a monthly goal of 3 with 2 books finished this month, and a yearly goal of 24 with 14 finished this year
- **THEN** Today shows "2 of 3 books this month" and "14 of 24 this year", each with a bar

#### Scenario: Both goals off
- **GIVEN** both goals are off
- **THEN** Today shows no book-goal progress

#### Scenario: Goal exceeded
- **GIVEN** a monthly goal of 3 with 4 books finished this month
- **THEN** the line reads "4 of 3 books this month" and the bar is full

#### Scenario: Row opens the goal
- **WHEN** the reader taps the month row
- **THEN** the screen where book goals are set opens

### Requirement: Finish by
A book being read SHALL offer "Finish by" on its page, below Started and Finished: a date, today or later, chosen with the native date picker, which can be cleared. The date SHALL be kept with the book and be optional. While the date input has focus the page SHALL NOT be re-rendered, so the native picker stays open; the page SHALL refresh once the input loses focus.

#### Scenario: Set a target
- **WHEN** the reader picks 31 Dec on a reading book
- **THEN** the book keeps that date and the page shows it

#### Scenario: Clear a target
- **WHEN** the reader clears the date
- **THEN** the book has no target

#### Scenario: Only while reading
- **GIVEN** a paused, DNF or read book
- **THEN** its page offers no Finish by

#### Scenario: Past date refused
- **WHEN** a date before today is entered
- **THEN** a message is shown and the target is unchanged

#### Scenario: Picker stays open
- **WHEN** the reader taps the empty Finish by field and the system picker selects a date while the field has focus
- **THEN** the date is saved, the field stays in place, and the daily amount appears once the field loses focus

### Requirement: Daily amount needed
For a reading book with a target the page and the book's Today row SHALL show the amount per day needed to finish by then. It SHALL be computed from the position at the start of the day (the last position logged before today, else the start page): what was left then divided by the days left including today, rounded up, in pages, or in minutes for audiobooks. The amount SHALL NOT change when the reader logs reading today. Alongside it the Today row SHALL show what was read today against it and mark it done when the amount is reached. When the target date has passed and the book is not finished, they SHALL say "Target passed" and nothing else about it.

#### Scenario: Pages a day
- **GIVEN** a book with 180 pages left at the start of today and a target 10 days ahead including today
- **THEN** it shows "18 pages a day to finish by" followed by the date

#### Scenario: Stable through the day
- **GIVEN** that book
- **WHEN** the reader logs 20 pages today
- **THEN** the amount is still 18 pages a day, today's progress is 20 of 18 and it is marked done

#### Scenario: Next day
- **GIVEN** that book after the reader logged 20 pages yesterday
- **THEN** today's amount is 160 pages over 9 days, rounded up to 18

#### Scenario: Audiobook
- **GIVEN** an audiobook with 300 minutes left at the start of today and a target 10 days ahead including today
- **THEN** it shows "30 min a day to finish by" followed by the date

#### Scenario: Target is today
- **GIVEN** a book with 40 pages left at the start of today and a target of today
- **THEN** it shows "40 pages a day to finish by" followed by today's date

#### Scenario: Backfilled day before today
- **GIVEN** the 10-day book and a reader who logs pages for yesterday
- **THEN** today's amount is recomputed from that later start position

#### Scenario: Target passed
- **GIVEN** a reading book whose target was yesterday
- **THEN** it shows "Target passed"

#### Scenario: No target
- **GIVEN** a reading book without a target
- **THEN** no daily amount is shown

### Requirement: Month goals are per month
The monthly book goal SHALL be stored per month (an optional map from month to a whole number of at least 1) and SHALL be set on the month page. Today's month row SHALL use the current month's own goal and SHALL show nothing for a month with no goal. The yearly goal SHALL be set on the year page, off or a whole number of at least 1, off by default.

#### Scenario: New month, no goal yet
- **GIVEN** a goal of 3 for November and none for December
- **WHEN** December starts
- **THEN** Today shows no month row until a December goal is set

#### Scenario: Each month keeps its goal
- **GIVEN** November with goal 3 and December set to 5
- **THEN** November's page still shows 3 and December's shows 5

#### Scenario: Old data stays valid
- **GIVEN** an export or saved data with only the former single month goal, or with none
- **THEN** it is accepted, and an export with a month map is accepted too

#### Scenario: Bad stored month goal
- **WHEN** an import has a month key that is not YYYY-MM or a goal that is not a whole number of at least 1
- **THEN** the import is refused as invalid settings and nothing is changed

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

### Requirement: Covers fit their month slots
Every cover in the month slots SHALL stay inside its slot, whatever the length of the book title, so neighbouring slots are never covered.

#### Scenario: Long title without a photo
- **GIVEN** a book finished this month with a long title and no cover photo
- **WHEN** the reader opens Goals
- **THEN** its slot cover has the same size as the empty slots next to it
