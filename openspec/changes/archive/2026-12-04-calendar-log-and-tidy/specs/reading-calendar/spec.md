## MODIFIED Requirements

### Requirement: Calendar tab
The tab bar SHALL have a Calendar tab, left of the Log button, that opens a screen with a month grid, a Goal | Books switch and previous and next month buttons. It SHALL open on the current month in the mode last used in the session (Goal at first), and its tab SHALL be marked while it is shown. The Stats screen SHALL NOT exist; its old address SHALL open Today.

#### Scenario: Open
- **WHEN** the reader taps Calendar
- **THEN** the current month is shown in a Monday-to-Sunday grid with Goal selected and the Calendar tab marked

#### Scenario: Old addresses
- **WHEN** the app is opened at the old Stats address
- **THEN** Today is shown

## ADDED Requirements

### Requirement: Reading log
The Calendar tab SHALL show a "Reading log" row, at least 44px high and visible without scrolling at 390px, that opens the Reading log at `#/log`. The log SHALL list every logged day, newest first, 30 days at a time with "Show older" for more; each day shows its label (Today, Yesterday, else the date), the day's goal share (with a check when met) and one row per book with the amount read (pages, or minutes listened) and minutes spent. Tapping a row SHALL open the same entry edit sheet as the day panel. The screen SHALL slide in, have a Back control and an edge swipe that return to the screen the reader came from, or to the Calendar when opened directly, and the Calendar tab SHALL stay marked. With nothing logged it SHALL say so.

#### Scenario: Open from the Calendar
- **WHEN** the reader taps "Reading log" on the Calendar
- **THEN** the log opens with the newest logged day first and the Calendar tab marked

#### Scenario: Edit from the log
- **WHEN** the reader taps an entry and saves a new page
- **THEN** the sheet closes, the log shows the new amount and an Undo toast appears

#### Scenario: Back
- **WHEN** the reader taps Back, or opened the log directly by its address
- **THEN** the Calendar is shown

#### Scenario: Older days
- **GIVEN** more than 30 logged days
- **THEN** the log shows 30 and "Show older" adds 30 more
