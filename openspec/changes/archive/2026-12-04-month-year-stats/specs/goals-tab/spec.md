## ADDED Requirements

### Requirement: Reading panel on the month and year pages
The month page SHALL show, after the goal slots and form and before Past months, a panel for the month being viewed; the year page SHALL show the same panel for the year being viewed, after the Books finished panel and before the month covers. The panel SHALL show pages read, min read (entry minutes of paper and e-books), min listened (audiobooks), and a Reading vs listening bar sized by days, with a key. A period without reading SHALL show zeros and an empty bar.

#### Scenario: Month reading panel
- **GIVEN** this month 20 pages read in 20 minutes on paper and 15 minutes of an audiobook, on one day
- **THEN** the panel shows "20 pages read", "20 min read" and "15 min listened", between the goal form and Past months

#### Scenario: Year reading panel
- **GIVEN** reading logged in the year
- **THEN** the same panel for the year sits after the Books finished panel and before the month covers

#### Scenario: Audiobook minutes are not minutes read
- **GIVEN** only an audiobook listened to for 30 minutes
- **THEN** the panel shows "0 min read" and "30 min listened"

### Requirement: Past months fold
Past months on the month page SHALL list the 6 most recent months before the month being viewed. Older months SHALL sit in a closed native details with the summary "Earlier months (N)", N being how many it holds. With 6 or fewer earlier months there SHALL be no details.

#### Scenario: Earlier months fold
- **GIVEN** nine months before this one with a goal or a finished book
- **THEN** Past months lists the six newest and a closed "Earlier months (3)" holds the other three

#### Scenario: Few earlier months
- **GIVEN** five earlier months
- **THEN** all five are listed and there is no Earlier months details
