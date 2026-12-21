## ADDED Requirements

### Requirement: Pause the reading timer
A running timer SHALL offer Pause between its clock and Discard. A paused timer SHALL stop its clock, say "Paused", offer Resume in place of Pause and keep Discard. Paused time SHALL NOT count: Resume SHALL continue from the paused value. A paused timer SHALL stay paused until Resume, Discard or Save, also across closing the app.

#### Scenario: Pause and resume
- **GIVEN** a timer that ran 10 minutes and was then paused for 30 minutes
- **WHEN** the reader taps Resume
- **THEN** the clock continues from 10:00

#### Scenario: Minutes while paused
- **GIVEN** a timer paused after 12 minutes
- **WHEN** the reader opens its log window
- **THEN** the clock shows 12:00, stopped, and Minutes shows 12

### Requirement: Paused timer elsewhere
Another book's log window SHALL say the timer is paused on its book, and the Today row of that book SHALL show "Timer paused" with its minutes.

#### Scenario: Paused on Today
- **GIVEN** a timer paused after 12 minutes
- **WHEN** the reader views Today
- **THEN** that book's row shows "Timer paused · 12 min"

#### Scenario: Paused timer on another book
- **GIVEN** a timer paused on book A
- **WHEN** the reader opens the log window of book B
- **THEN** the window says the timer is paused on book A and offers no Start
