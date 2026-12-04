## MODIFIED Requirements

### Requirement: Shelf
The shelf SHALL lead with the number of books finished this year, their pages (full length, paper and e-books only), audiobook time listened and average rating; then Currently Reading; then Read, newest finish first, grouped by year or, with the switch, by month; then Paused and DNF, each folded with its count. Every cover opens the book's page. Books in progress SHALL NOT count in the summary.
#### Scenario: Summary
- **GIVEN** two books finished this year with 4 and 5 stars and 900 pages in total
- **THEN** the shelf leads with 2 books, 900 pages and average 4.5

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
- **THEN** the shelf shows 3 books and "500 pages · 105 h listened"
