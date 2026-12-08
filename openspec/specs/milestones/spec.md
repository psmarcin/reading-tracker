# milestones Specification

## Purpose

Celebrates real reading achievements at the moment they happen, so steady reading feels noticed without adding pressure.

## Requirements

### Requirement: Milestones
The system SHALL recognise these milestones: a current streak of 7, 30, 100 or 365 days; every further 1,000 pages read in total; the 10th, 25th and 50th book finished in a calendar year; and today's daily goal being met (one per day, only for today). Milestones SHALL be derived from the data, never stored.

#### Scenario: Thresholds
- **GIVEN** a 30-day streak, 2,150 pages in total and 10 books finished this year
- **THEN** the reached milestones are streak 7 and 30, pages 1,000 and 2,000, and book 10

### Requirement: Celebrate when crossed
When a save or a finished book makes a milestone newly reached, the app SHALL show one celebration card for the biggest one crossed, with a short line and a Continue button. When the milestone comes with finishing a book, the card SHALL appear after the finish sheet closes. Nothing SHALL be shown when no milestone was crossed, and missed milestones SHALL never be mentioned.

#### Scenario: Seventh day
- **GIVEN** a 6-day streak ending yesterday
- **WHEN** the reader logs pages for today
- **THEN** a card says "7 days in a row"

#### Scenario: Backfill counts
- **GIVEN** reading on the 6 days before yesterday and nothing yesterday
- **WHEN** the reader logs yesterday
- **THEN** the 7-day card is shown

#### Scenario: No repeat
- **GIVEN** a 7-day streak already celebrated
- **WHEN** the reader logs more pages the same day
- **THEN** no card is shown

#### Scenario: Tenth book
- **GIVEN** 9 books finished this year
- **WHEN** the reader taps Done in the finish sheet for the 10th
- **THEN** after the sheet closes a card says "10 books this year"

### Requirement: Goal-reached card
When a save makes today's goal met for the first time today, the card SHALL be full screen: a flame, the streak count after the save with "day streak" (count 1) or "days in a row", "Today's goal reached", a track of four days (the previous day done, today emphasised, two upcoming) and "Tap to continue". On a streak of 7, 30, 100 or 365 it SHALL carry that step's line. Motion SHALL respect reduced-motion. Editing a past day, opening the app, importing or restoring SHALL NOT show it.

#### Scenario: Ranking
- **WHEN** one save reaches today's goal and also a finished-book, page or streak milestone
- **THEN** one card is shown: the book card, else the goal card (carrying the streak line on day 7, 30, 100 or 365)

#### Scenario: Goal reached today
- **GIVEN** a 2-day streak ending yesterday and a goal of 10 pages
- **WHEN** the reader logs 10 pages for today
- **THEN** a full-screen card says "3 days in a row" and "Today's goal reached", and a tap closes it

#### Scenario: First day of a streak
- **GIVEN** no streak
- **WHEN** the reader logs enough to meet today's goal
- **THEN** the card says "1 day streak"

#### Scenario: Past day edit
- **WHEN** the reader edits an earlier day
- **THEN** no goal card is shown

### Requirement: Finish card
After Done on the finish sheet closes it, the app SHALL show a full-screen card: confetti, cover, "Congratulations!", "You finished" and the title, pages read (time listened for audiobooks) in days from start to finish, the rating, and the books finished that year. A milestone crossed by the same Done SHALL be a line on it, not a second card. Not finished yet SHALL show none. Motion SHALL respect reduced-motion.

#### Scenario: Finish a paper book
- **GIVEN** a 300-page book started 9 days before the finish date and no other book finished this year
- **WHEN** the reader rates it 4 and taps Done
- **THEN** a card says "Congratulations!", "You finished" with its title, "300 pages in 9 days", shows four stars and "1 book this year"

#### Scenario: Finish an audiobook
- **GIVEN** an audiobook of 7 h 44 min
- **WHEN** the reader finishes it
- **THEN** the card says "7 h 44 min listened"

#### Scenario: Goal reached with the finish
- **GIVEN** saving the last page today also meets today's goal
- **WHEN** the reader taps Done
- **THEN** one card is shown, with a "Today's goal reached" line, and nothing follows it

#### Scenario: Not finished yet
- **WHEN** the reader taps Not finished yet
- **THEN** no card is shown
