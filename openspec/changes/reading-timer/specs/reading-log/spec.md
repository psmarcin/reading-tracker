## ADDED Requirements

### Requirement: Reading timer
The log window SHALL offer "Start timer" for its book when no timer is running. A running timer SHALL be kept as its book and start time on the device, outside the reading data, so it keeps counting while the window is closed or the app is not open. Only one timer SHALL run at a time.

#### Scenario: Start
- **GIVEN** no timer is running
- **WHEN** the reader taps Start timer in the log window of a book
- **THEN** the window shows the timer running from 0:00

#### Scenario: Keeps counting while closed
- **GIVEN** a timer started at 20:00
- **WHEN** the reader closes the app and opens the log window of that book at 20:25
- **THEN** the window shows 25 minutes elapsed

#### Scenario: Timer on another book
- **GIVEN** a timer running on book A
- **WHEN** the reader opens the log window of book B
- **THEN** the window says the timer is running on book A and offers no Start

### Requirement: Timer fills Minutes
While the timer of the window's book runs and the reader has not typed in Minutes, the Minutes field SHALL show the elapsed whole minutes, at least 1, and follow the time. Saving SHALL use the Minutes field as before and SHALL stop the timer. Discard SHALL stop the timer without changing anything else.

#### Scenario: Save with the timer
- **GIVEN** a timer started 32 minutes ago on a book
- **WHEN** the reader opens its log window, types the page and saves
- **THEN** the entry has 32 minutes and no timer is running

#### Scenario: Typed minutes win
- **GIVEN** a running timer on the book
- **WHEN** the reader types 20 in Minutes and saves
- **THEN** the entry has 20 minutes and no timer is running

#### Scenario: Discard
- **GIVEN** a running timer
- **WHEN** the reader taps Discard
- **THEN** no timer is running and nothing is saved

### Requirement: Running timer on Home
The Home card of a book whose timer runs SHALL show that the timer is running.

#### Scenario: Card mark
- **GIVEN** a timer running on a book being read
- **WHEN** the reader views Home
- **THEN** that book's card shows the timer mark and the other cards do not
