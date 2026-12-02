# book-goals Specification

## Purpose

Lets the reader set monthly and yearly targets for finished books and a finish-by date per book, and shows the progress and the daily amount needed to reach them.

## Requirements

### Requirement: Goals in settings
Settings SHALL offer "Books per month" and "Books per year". Each SHALL be off or a whole number of at least 1, and SHALL be off by default. Anything else SHALL be refused with a message and change nothing.

#### Scenario: Off by default
- **GIVEN** a fresh install
- **THEN** both goals are off

#### Scenario: Set a goal
- **WHEN** the reader enters 3 for Books per month
- **THEN** the goal is stored and Home shows it

#### Scenario: Turn a goal off
- **WHEN** the reader empties the field
- **THEN** the goal is off

#### Scenario: Invalid value
- **WHEN** the reader enters 0 or text
- **THEN** a message is shown and the goal is unchanged

### Requirement: Progress on Home
Under the goal card Home SHALL show, for each goal that is on, how many books were finished in the current month or year against the goal, with a thin progress bar. Home SHALL show nothing for goals that are off.

#### Scenario: Both goals on
- **GIVEN** a monthly goal of 3 with 2 books finished this month, and a yearly goal of 24 with 14 finished this year
- **THEN** Home shows "2 of 3 books this month" and "14 of 24 this year", each with a bar

#### Scenario: Both goals off
- **GIVEN** both goals are off
- **THEN** Home shows no book-goal progress

#### Scenario: Goal exceeded
- **GIVEN** a monthly goal of 3 with 4 books finished this month
- **THEN** the line reads "4 of 3 books this month" and the bar is full

### Requirement: Finish by
A book being read SHALL offer "Finish by" on its page, below Started and Finished: a date, today or later, chosen with the native date picker, which can be cleared. The date SHALL be kept with the book and be optional.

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

### Requirement: Daily amount needed
For a reading book with a target the page and the book's Home card SHALL show the amount per day needed to finish by then: what is left divided by the days left including today, rounded up, in pages, or in minutes for audiobooks. When the target date has passed and the book is not finished, they SHALL say "Target passed" and nothing else about it.

#### Scenario: Pages a day
- **GIVEN** a book with 180 pages left and a target 10 days ahead including today
- **THEN** it shows "18 pages a day to finish by" followed by the date

#### Scenario: Audiobook
- **GIVEN** an audiobook with 300 minutes left and a target 10 days ahead including today
- **THEN** it shows "30 min a day to finish by" followed by the date

#### Scenario: Target is today
- **GIVEN** a book with 40 pages left and a target of today
- **THEN** it shows "40 pages a day to finish by" followed by today's date

#### Scenario: Target passed
- **GIVEN** a reading book whose target was yesterday
- **THEN** it shows "Target passed"

#### Scenario: No target
- **GIVEN** a reading book without a target
- **THEN** no daily amount is shown
