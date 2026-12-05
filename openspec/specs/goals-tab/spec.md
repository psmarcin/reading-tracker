# goals-tab Specification

## Purpose

TBD - created by archiving change goals-tab. Update Purpose after archive.

## Requirements

### Requirement: Goals tab
The tab bar SHALL read Today, Calendar, the Log button, Goals, Books. The Goals tab SHALL show, in order: the daily goal card, the current month card, the current year card, the Deadlines list and a line with the books finished this year and their average rating. There SHALL be no Settings tab.

#### Scenario: Tab bar
- **WHEN** the app opens
- **THEN** the tab bar shows Today, Calendar, the Log button, Goals and Books, and no Settings

#### Scenario: Daily goal card
- **GIVEN** a goal of 10 minutes, 7 minutes logged today and a 12-day streak with 20 as the best
- **THEN** the card shows the goal, "7 / 10 today", the streak 12 and the best streak 20

### Requirement: Settings from the gear
The Goals tab SHALL have a gear button, labelled Settings, that opens the Settings screen. It SHALL be the only control on the tab that opens Settings; the daily goal card SHALL be read-only and SHALL NOT link to Settings. Settings SHALL have a Back control that returns to the screen the reader came from, or to Goals when opened directly, and the edge swipe SHALL do the same.

#### Scenario: Open and leave
- **WHEN** the reader taps the gear on Goals and then Back
- **THEN** Settings opens, then Goals is shown again

#### Scenario: One way in
- **WHEN** the reader looks at the daily goal card
- **THEN** it shows no Edit link and only the gear opens Settings

### Requirement: Month page
Opening the month card SHALL show that month's page with previous and next month controls (next not past the current month). It SHALL show the books finished in the month against the month's goal as numbered slots, one per goal book, filled with the cover of each finished book in finish order, and SHALL show books past the goal as bonus. It SHALL list Past months, newest first, each with its own goal, its result and a check mark when met.

#### Scenario: Slots
- **GIVEN** a goal of 4 for this month and one book finished this month
- **THEN** the page shows "1 of 4", one cover and three empty slots numbered 2, 3 and 4

#### Scenario: Bonus
- **GIVEN** a goal of 3 for November and 4 books finished in November
- **WHEN** the reader opens November
- **THEN** it shows "4 of 3", three filled slots and the fourth cover marked bonus

#### Scenario: Past months
- **GIVEN** October with goal 3 and 3 finished, November with goal 3 and 4 finished
- **THEN** Past months lists November "4 / 3" with "+1 bonus" above October "3 / 3"

### Requirement: Set a month's goal
Each month SHALL have its own book goal, a whole number of at least 1 or none. The month page SHALL offer Edit goal for the current and later months, and SHALL refuse a goal for a month that is over. Empty SHALL clear the goal. A month without a goal SHALL say so and offer to set one, prefilled with the most recent earlier goal. A goal already set for the current month by the former single "Books per month" value SHALL keep applying to the current month until the reader sets one.

#### Scenario: Set for the new month
- **GIVEN** November had goal 3 and it is now the 1st of December with no December goal
- **THEN** the Goals tab and the month page say no goal is set for December and offer 3 as the suggestion

#### Scenario: Past month is final
- **WHEN** the reader tries to set a goal for a past month
- **THEN** a message says so and nothing changes

#### Scenario: Invalid value
- **WHEN** the reader enters 0 or text
- **THEN** a message is shown and the goal is unchanged

#### Scenario: Old single goal
- **GIVEN** saved data with `bookGoals.month = 3` and no month entries
- **THEN** the current month's goal is 3 and a past month shows its result without a goal

### Requirement: Year page
Opening the year card SHALL show that year's page: the year goal (Edit goal, empty means off, else a whole number of at least 1), "N of G" with a bar and how far over or under, then every book finished that year as covers grouped by month, newest month first, each cover with the book's rating. A cover SHALL open the book's page. Books not finished SHALL NOT appear.

#### Scenario: Grid
- **GIVEN** books finished in March (2) and November (1) 2026
- **THEN** the page lists November with 1 cover, then March with 2, each with its star rating

#### Scenario: Over the goal
- **GIVEN** a year goal of 24 and 32 books finished
- **THEN** the page says 8 over the goal

#### Scenario: No goal
- **GIVEN** no year goal
- **THEN** the page shows the count without "of" and offers Set goal

### Requirement: Deadlines list
The Goals tab SHALL list every reading book that has a Finish by date, soonest first, with its cover, title, the date and the daily amount needed (or "Target passed"). A row SHALL open the book's page. With no such book the list SHALL be absent.

#### Scenario: Two deadlines
- **GIVEN** two reading books with targets on the 16th and the 4th of December
- **THEN** the list shows the 4th first, then the 16th, each with its amount per day

#### Scenario: No deadlines
- **GIVEN** no reading book has a target
- **THEN** the Goals tab shows no Deadlines section

### Requirement: Books tab name
The tab and screen formerly called Shelf SHALL be called Books. Its behaviour SHALL not change.

#### Scenario: Label
- **WHEN** the reader opens the Books tab
- **THEN** the heading reads Books and the list is as the shelf was

### Requirement: Goal screens slide
Opening Settings, a month page or a year page SHALL slide in from the right and going back SHALL slide out to the right, like the book page, with the same reduced-motion and unsupported-browser rules; switching tabs SHALL show the new screen at once.

#### Scenario: Month page slides
- **WHEN** the reader opens the month card
- **THEN** the month page slides in and the tab bar stays still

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

### Requirement: Year stepper on the year page
The year page SHALL show a small stepper under its heading with the year, a previous and a next button, opening the neighbouring year page by replacing the current history entry so Back leaves in one step. Previous SHALL be disabled at the earliest year with a finished book or an entry (or when there is no data), next at the current year. The yearly goal and its Edit goal control SHALL show for the current year only. The reading panel and month covers SHALL follow the year shown.

#### Scenario: Browse earlier years
- **GIVEN** books finished this year and last year, and an entry two years ago
- **WHEN** the reader taps the previous button twice
- **THEN** the page shows the year two years ago, with previous disabled, no goal, and Back still leaves the year pages in one step

#### Scenario: Earlier year has no goal
- **GIVEN** a yearly goal of 12
- **WHEN** the reader opens last year
- **THEN** the page shows its books and reading figures without the goal or Edit goal
