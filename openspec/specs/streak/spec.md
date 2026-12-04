# streak Specification

## Purpose

Shows how many consecutive days the reader has read, in a way that survives logging a day late.

## Requirements

### Requirement: Counting days
A calendar date SHALL count toward streaks when its daily goal is met (see daily-goal), summed across all books regardless of their status. Streaks SHALL be derived from entries and never stored.

#### Scenario: Any book keeps the day
- **GIVEN** a goal of 10 pages and 10 pages read in one book and none in another on a date
- **THEN** that date counts

#### Scenario: Zero-page entry
- **GIVEN** a date whose only entry repeats the previous page and has no minutes
- **THEN** that date does not count

#### Scenario: Below the goal
- **GIVEN** a goal of 10 pages or 10 minutes and a date with 5 pages in 5 minutes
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

### Requirement: Days read this year
The system SHALL count the calendar days of the current year whose goal was met. This count SHALL never reset within the year and SHALL be shown on the Calendar's Goal view.

#### Scenario: After a broken streak
- **GIVEN** 287 goal-met days this year and a streak that just broke
- **THEN** the streak shows 0 and days read this year still shows 287

### Requirement: Gentle wording for missed days
Missed days SHALL be shown in neutral colours, never as errors, and streak wording SHALL never be loss-framed. While the grace applies, the streak SHALL be described as still counting yesterday.

#### Scenario: Morning grace
- **GIVEN** yesterday not logged and the streak alive through the day before
- **THEN** the streak tile reads that yesterday still counts

### Requirement: Amount that keeps the streak
The Today screen SHALL show under the streak what the reader still needs to read today, derived from today's share of the goal: the remaining share of the goal in minutes and in pages, rounded up. When today's goal is met it SHALL say so instead. The unit SHALL be minutes when every reading book is an audiobook, pages when none is, and both when the formats are mixed. The wording SHALL follow the streak: "keeps your streak" when the run reaches yesterday, "makes today count" when the run ends the day before yesterday (the late-logging grace, with the nudge to log yesterday still shown), "starts a streak" when the streak is 0. Nothing is stored for this.

#### Scenario: Part of the goal read
- **GIVEN** a goal of 10 pages or 10 minutes, a streak of 5 ending yesterday and 7 minutes of an audiobook today
- **THEN** it reads "3 min keeps your streak"

#### Scenario: Goal met
- **GIVEN** the same streak and 12 minutes today
- **THEN** it reads that today's goal is done and shows no amount

#### Scenario: Mixed formats
- **GIVEN** a paper book and an audiobook in progress, the same goal and nothing read today
- **THEN** it reads "10 pages or 10 min keeps your streak"

#### Scenario: Grace
- **GIVEN** a streak ending the day before yesterday and nothing logged for yesterday or today
- **THEN** it reads "10 pages makes today count" for a paper book, and the nudge to log yesterday is still shown

#### Scenario: No streak
- **GIVEN** no counting day in the last two days
- **THEN** it reads "10 pages starts a streak" for a paper book
