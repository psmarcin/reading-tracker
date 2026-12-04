## ADDED Requirements

### Requirement: Deadline line in the log window
For a reading book with a Finish by target, the log window opened on today SHALL show "Today X / Y" in pages, or minutes for audiobooks: X is what has been read today including the typed position, Y the daily amount needed. While X is below Y it SHALL continue "to stay on track for" the date; once X reaches Y it SHALL show a check, use the done colour and read "on track for" the date. It SHALL NOT show after the target has passed or for another day than today.

#### Scenario: Below the need
- **GIVEN** a book with a need of 18 pages today and nothing read today
- **WHEN** the reader types a position 10 pages ahead
- **THEN** the line reads "Today 10 / 18 pages to stay on track for" the date, without a check

#### Scenario: Need reached
- **GIVEN** the same book
- **WHEN** the reader types a position 18 or more pages ahead
- **THEN** the line reads "Today 18 / 18 pages" with a check followed by "on track for" the date, in the done colour

#### Scenario: Already met before opening
- **GIVEN** a book whose need is 2 pages and 4 pages already logged today
- **WHEN** the reader opens the log window
- **THEN** the line reads "Today 4 / 2 pages" with a check and "on track for" the date

#### Scenario: Audiobook
- **GIVEN** an audiobook with a need of 30 minutes and 30 minutes of position logged today
- **THEN** the line reads "Today 30 / 30 min" with a check and "on track for" the date

### Requirement: Position steppers in the log window
The log window SHALL show a − and a + button around the position field (Page, or hours and minutes for audiobooks). One press SHALL move the position by one page, or one minute for audiobooks, from the typed value or else from where the day starts, within the start page to the total pages (0 to the length for audiobooks). The live lines SHALL update as when typing, and the +10 and +25 shortcuts SHALL remain.

#### Scenario: One page
- **GIVEN** a book on page 40 with nothing typed
- **WHEN** the reader presses +
- **THEN** the Page field reads 41 and the live line reads "+1 page" with its share of the goal

#### Scenario: Limits
- **GIVEN** a book of 300 pages with 300 typed
- **WHEN** the reader presses +
- **THEN** the Page field still reads 300

#### Scenario: Audiobook rolls over the hour
- **GIVEN** an audiobook position of 1 h 59 min
- **WHEN** the reader presses +
- **THEN** the position reads 2 h 0 min, and − brings it back to 1 h 59 min


### Requirement: Stepper holding and labels
Holding a stepper button SHALL repeat the step after a short delay until it is released. The buttons SHALL be at least 44px and labelled "One page less" and "One page more" ("One minute less" and "One minute more" for audiobooks).

#### Scenario: Holding
- **WHEN** the reader holds + for about a second
- **THEN** the position keeps rising until the button is released

#### Scenario: Labels
- **WHEN** the log window opens on a paper book
- **THEN** the buttons are named "One page less" and "One page more"

### Requirement: Log window opens without the keyboard
Opening the log window SHALL NOT focus a text field, so the phone keyboard stays down until the reader taps a field.

#### Scenario: Open the log window
- **WHEN** the reader taps a book on Today
- **THEN** the log window opens with the steppers and shortcuts visible and no keyboard
