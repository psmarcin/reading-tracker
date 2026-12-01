# Spec Delta

## Purpose

Gives the reader a simple view of how much the reader has read over time, across all their books.

## ADDED Requirements

### Requirement: Pages per day chart
The stats screen SHALL show a bar chart of pages read per day for the last 30 days including today, summed across all books regardless of status. Days without reading SHALL appear as empty bars.

#### Scenario: Mixed days
- **GIVEN** 24 pages read yesterday across two books and none today
- **THEN** yesterday's bar represents 24 and today's bar is empty

### Requirement: Totals
The system SHALL show total pages read today, this week (Monday to Sunday), this month and all time. Today and this week SHALL also appear on the log screen.

#### Scenario: Week boundary
- **GIVEN** 30 pages read last Sunday and 20 pages read this Monday
- **WHEN** the reader views totals on Monday
- **THEN** this week shows 20

### Requirement: Streak figures on stats
The stats screen SHALL show the current streak and the longest streak.

#### Scenario: Both shown
- **GIVEN** a current streak of 5 and a longest streak of 20
- **THEN** the stats screen shows both numbers
