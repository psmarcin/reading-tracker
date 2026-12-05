## MODIFIED Requirements

### Requirement: Goal view
In Goal view each day up to today SHALL show its goal state: met, some reading (outlined) or nothing (plain). Met days in a row SHALL form one band with a filled circle at each end of the run, and a rounded cap where the run goes on over a week edge. Later days SHALL be faded and not tappable; today SHALL be marked. Below the grid it SHALL show the current streak, the longest streak, the days met in the shown month and the days read this year.

#### Scenario: Goal days of a month
- **GIVEN** in December the goal was met on the 1st and 2nd and 5 pages under the goal were read on the 3rd
- **WHEN** the reader views December in Goal view
- **THEN** the 1st and 2nd are filled circles joined by a band, the 3rd is outlined and the other days up to today are plain

#### Scenario: A run over a week edge
- **GIVEN** the goal was met on a Sunday and the Monday after it
- **THEN** the Sunday is a circle and the Monday, first in its row, begins with a rounded cap that leads into its circle

#### Scenario: First weekday
- **GIVEN** a month whose 1st is a Wednesday
- **THEN** the 1st sits under W, with two empty places before it

#### Scenario: Footer
- **GIVEN** a current streak of 5, a longest streak of 20 and the goal met on 2 days of the shown month
- **THEN** the footer shows 5, 20 and 2 days met, and the days read this year
