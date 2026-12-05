# daily-goal Specification

## Purpose

Defines when a day of reading or listening counts: a daily goal of pages or minutes, with each day judged by the goal that applied then.

## Requirements

### Requirement: Goal by pages or minutes
The daily goal SHALL be a number of pages or a number of minutes, either one being enough. It SHALL default to 10 pages or 10 minutes.

#### Scenario: Default
- **GIVEN** a fresh install
- **THEN** the goal is 10 pages or 10 minutes

### Requirement: Entry progress
Each entry SHALL count toward the goal by whichever measure is closer to it: pages read divided by the page goal, or minutes divided by the minute goal, taking the larger. Pages and minutes of one entry SHALL NOT be added. Audiobook entries count by minutes only, where the minutes are the change in position unless entered otherwise.

#### Scenario: Slow book
- **GIVEN** a goal of 10 pages or 10 minutes
- **WHEN** one entry has 2 pages in 10 minutes
- **THEN** the entry counts 100%

#### Scenario: Fast book
- **WHEN** one entry has 10 pages in 3 minutes
- **THEN** the entry counts 100%

#### Scenario: Short session
- **WHEN** one entry has 5 pages in 5 minutes
- **THEN** the entry counts 50%

#### Scenario: Audiobook
- **WHEN** an audiobook entry moves the position from 2 h 00 min to 2 h 25 min
- **THEN** the entry counts 250%

### Requirement: Day progress
A day's progress SHALL be the sum of its entries' progress across all books, regardless of their status. The day is met at 100% or more.

#### Scenario: Two formats in one day
- **GIVEN** a goal of 10 pages or 10 minutes
- **WHEN** the reader logs 6 pages of a paper book (60%) and 5 minutes of an audiobook (50%)
- **THEN** the day is at 110% and met

### Requirement: Goal history
Changing the goal SHALL take effect from the day of the change. Every day SHALL be judged by the goal that applied on that day, so earlier met days stay met.

#### Scenario: Raising the goal
- **GIVEN** a day last week met with 12 pages under a 10-page goal
- **WHEN** the reader raises the goal to 20 pages today
- **THEN** last week's day is still met and the streak is unchanged

### Requirement: Badge follows today's goal
With the icon badge on and permission granted, the app SHALL set the badge to 1 when today's goal is not met and clear it when it is met. It SHALL update when the page is hidden, on page hide and after each save, and clear the badge when the setting is turned off. Failures SHALL never break the app.

#### Scenario: Goal unmet
- **GIVEN** the badge on and today below 100%
- **WHEN** the page is hidden
- **THEN** the badge is set to 1

#### Scenario: Goal met
- **GIVEN** the badge on and today at 100% or more
- **WHEN** the page is hidden
- **THEN** the badge is cleared

### Requirement: Shares below the goal never read 100 percent
A day's share of the goal shown as a percent (Today ring and dots, Goals daily card, Calendar and Log day panels) SHALL be rounded to a whole percent but SHALL read at most 99% until the day is met.

#### Scenario: Nearly met
- **GIVEN** a goal of 1000 pages and 996 pages read today
- **THEN** Today shows 99% and no goal-met mark
