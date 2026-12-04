# reading-calendar Specification

## Purpose

TBD - created by archiving change calendar-tab. Update Purpose after archive.

## Requirements

### Requirement: Calendar tab
The tab bar SHALL have a Calendar tab, left of the Log button, that opens a screen with a month grid, a Goal | Books switch and previous and next month buttons. It SHALL open on the current month in the mode last used in the session (Goal at first), and its tab SHALL be marked while it is shown. The Stats and Reading log screens SHALL NOT exist; their old addresses SHALL open Today.

#### Scenario: Open
- **WHEN** the reader taps Calendar
- **THEN** the current month is shown in a Monday-to-Sunday grid with Goal selected and the Calendar tab marked

#### Scenario: Old addresses
- **WHEN** the app is opened at the old Stats or Reading log address
- **THEN** Today is shown

### Requirement: Month navigation
Previous and next SHALL move one month at a time. Next SHALL be disabled in the current month; previous SHALL be disabled in the month of the first entry (or the current month when nothing is logged). Leaving the screen SHALL reset the month to the current one.

#### Scenario: Move back
- **GIVEN** entries since September and today in December
- **WHEN** the reader taps previous
- **THEN** November is shown and next is enabled

#### Scenario: First month
- **GIVEN** the first entry is in September
- **WHEN** September is shown
- **THEN** previous is disabled

#### Scenario: Current month
- **WHEN** the current month is shown
- **THEN** next is disabled

### Requirement: Goal view
In Goal view each day up to today SHALL show its goal state: met (filled), some reading under the goal (outlined) or nothing (plain). Later days SHALL be faded and not tappable, and today SHALL be marked. Below the grid it SHALL show the current streak, the longest streak, the number of days the goal was met in the shown month, and the number of days read in the current year.

#### Scenario: Goal days of a month
- **GIVEN** in December the goal was met on the 1st and 2nd and 5 pages under the goal were read on the 3rd
- **WHEN** the reader views December in Goal view
- **THEN** the 1st and 2nd are filled, the 3rd is outlined and the other days up to today are plain

#### Scenario: First weekday
- **GIVEN** a month whose 1st is a Wednesday
- **THEN** the 1st sits under W, with two empty places before it

#### Scenario: Footer
- **GIVEN** a current streak of 5, a longest streak of 20 and the goal met on 2 days of the shown month
- **THEN** the footer shows 5, 20 and 2 days met, and the days read this year

### Requirement: Books view
In Books view each day with reading SHALL show the covers of every book read that day, small and side by side, wrapping inside the day when needed; no count badge SHALL replace covers. Days without reading and later days SHALL show only the date.

#### Scenario: Three books in one day
- **GIVEN** entries for three different books on the 14th
- **WHEN** the reader views that month in Books view
- **THEN** the 14th shows three covers

#### Scenario: Mode kept
- **GIVEN** Books view
- **WHEN** the reader opens a day's Log for this day window and closes it
- **THEN** Books view is still shown

### Requirement: Day panel
Tapping a day up to today SHALL select it and show, under the grid, the day's share of the goal in percent (marked when met) and its entries with cover, title, pages or audiobook minutes read, and minutes spent. The current month SHALL start with today selected. A day without entries SHALL say nothing was logged. Selecting a day SHALL NOT leave the screen.

#### Scenario: Two books on one day
- **GIVEN** 6 pages of a paperback and 5 minutes of an audiobook today, goal 10 pages or 10 minutes
- **WHEN** the reader opens Calendar
- **THEN** the panel shows today at 110%, met, with both entries

#### Scenario: Empty day
- **WHEN** the reader taps a day without entries
- **THEN** the panel says nothing was logged on it

#### Scenario: Future day
- **WHEN** the reader taps a later day
- **THEN** nothing is selected

### Requirement: Log for this day
The day panel SHALL have a Log for this day button that opens the log window with that date selected.

#### Scenario: Missed day
- **GIVEN** nothing logged on Monday 30 Nov
- **WHEN** the reader selects it and taps Log for this day
- **THEN** the log window opens with Monday 30 Nov selected

### Requirement: Edit an entry from the calendar
Tapping an entry in the day panel SHALL open the entry window where the reader can change the position reached and minutes, or delete the entry, with the same validation, saving and Undo as on a book's page.

#### Scenario: Change from the panel
- **GIVEN** an entry at page 120 on the selected day
- **WHEN** the reader changes it to 130 and saves
- **THEN** the panel and the grid show the new amount and an Undo toast is offered

#### Scenario: Delete and undo
- **WHEN** the reader deletes the entry and taps Undo
- **THEN** the entry is back
