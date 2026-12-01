# streak Specification

## Purpose

Shows how many consecutive days the reader has read, in a way that survives logging a day late.

## Requirements

### Requirement: Counting days
A calendar date SHALL count toward streaks when the pages read on that date, summed across all books regardless of their status, are greater than zero. Streaks SHALL be derived from entries and never stored.

#### Scenario: Any book keeps the day
- **GIVEN** 10 pages read in one book and none in another on a date
- **THEN** that date counts

#### Scenario: Zero-page entry
- **GIVEN** a date whose only entry repeats the previous page
- **THEN** that date does not count

### Requirement: Current streak with grace for late logging
The current streak SHALL be the length of the run of consecutive counting days ending on the most recent counting day, when that day is today, yesterday or the day before yesterday; otherwise it SHALL be 0. When the run ends on the day before yesterday, the streak SHALL be shown with a nudge to log yesterday.

#### Scenario: Logged today
- **GIVEN** counting days on each of the last 5 days including today
- **THEN** the streak shows 5 without a nudge

#### Scenario: Morning before backfilling
- **GIVEN** 12 consecutive counting days ending the day before yesterday and nothing for yesterday or today
- **THEN** the streak shows 12 with the nudge to log yesterday

#### Scenario: Backfill keeps the streak
- **GIVEN** the previous scenario
- **WHEN** the reader logs pages for yesterday
- **THEN** the streak shows 13 without a nudge

#### Scenario: Skipping yesterday
- **GIVEN** 12 consecutive counting days ending the day before yesterday
- **WHEN** the reader logs pages for today only
- **THEN** the streak shows 1

#### Scenario: Streak lost
- **GIVEN** the most recent counting day is three days ago
- **THEN** the streak shows 0

### Requirement: Longest streak
The system SHALL report the longest run of consecutive counting days ever recorded, with no grace window.

#### Scenario: Past record
- **GIVEN** a past run of 20 counting days and a current streak of 5
- **THEN** the longest streak is 20
