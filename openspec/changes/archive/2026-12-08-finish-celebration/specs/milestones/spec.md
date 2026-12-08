## ADDED Requirements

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
