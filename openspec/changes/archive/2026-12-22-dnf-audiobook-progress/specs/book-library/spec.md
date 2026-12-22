## MODIFIED Requirements

### Requirement: Shelf
The shelf SHALL lead with the number of books finished this year and their average rating to two decimals (no average when none is rated); then Currently Reading; then Read, newest finish first, grouped by year or, with the switch, by month; then Paused and DNF, each folded with its count. The lead SHALL NOT show pages or listened time: those figures live on the Yearly page. Every cover opens the book's page. Books in progress SHALL NOT count in the summary. A DNF book SHALL say where it was stopped and its total: pages for paper and e-books, hours and minutes for audiobooks.
#### Scenario: Summary
- **GIVEN** two books finished this year with 4 and 5 stars and 900 pages in total
- **THEN** the shelf leads with 2 books and "average ★ 4.50", and no pages

#### Scenario: Ordering and grouping
- **GIVEN** books finished in March 2026, November 2026 and December 2025
- **THEN** November comes before March under 2026, then 2025

#### Scenario: Books in progress
- **GIVEN** two books in progress and one finished this year
- **THEN** the shelf shows Currently Reading with the two covers and their percent, the summary still says 1 book, and tapping a cover opens that book's page

#### Scenario: By month
- **GIVEN** books finished in November and December 2026
- **WHEN** the reader switches to Month
- **THEN** Read shows December 2026 above November 2026

#### Scenario: Folded statuses
- **GIVEN** two paused books and one DNF
- **THEN** Paused (2) and DNF (1) are folded until tapped

#### Scenario: Audiobooks are listened time
- **GIVEN** a 300-page paperback and a 200-page e-book finished this year, and an audiobook of 6300 minutes
- **THEN** the shelf shows 3 books and neither pages nor listened time

#### Scenario: Progress under 100
- **GIVEN** a 1000-page book at page 996
- **THEN** its percent reads 99% until the last page is logged

#### Scenario: Where a DNF book was stopped
- **GIVEN** a DNF audiobook of 600 minutes stopped at minute 339, and a DNF paperback of 300 pages stopped at page 120
- **THEN** the audiobook says "stopped at 5 h 39 min of 10 h 00 min" and the paperback "stopped at p. 120 of 300"
