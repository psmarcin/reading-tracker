# Spec Delta

## ADDED Requirements

### Requirement: Home goal progress
The home screen SHALL show today's goal progress and the streak. Audiobook minutes SHALL NOT count as pages in any page total.

#### Scenario: Home tiles
- **GIVEN** 6 pages read today against a 10-page goal and a 12-day streak
- **THEN** home shows 60% of today's goal and a 12-day streak

#### Scenario: Audiobooks are not pages
- **GIVEN** 20 pages of a paperback and 30 minutes of an audiobook today
- **THEN** today's page total is 20

## REMOVED Requirements

### Requirement: Totals
**Reason**: The Stats screen is removed, so week, month, year and all-time page totals are no longer shown; the home guarantees move to Home goal progress.
**Migration**: See Home goal progress.

### Requirement: Streak figures on stats
**Reason**: The Stats screen is removed; the current and longest streak are shown on the Calendar's Goal view and the current streak on Today.
**Migration**: See reading-calendar, Goal view.

### Requirement: Estimated finish per book
**Reason**: The Stats screen is removed; each reading book's card on Today already shows its estimate.
**Migration**: None needed; the estimate rules stay as defined for the Today cards.

### Requirement: Period switch
**Reason**: The Stats screen is removed; the Calendar shows one month at a time.
**Migration**: See reading-calendar, Month navigation.

### Requirement: Period figures
**Reason**: Stats removed; the reader keeps only the calendar and the year cover grid as retrospective views.
**Migration**: None.

### Requirement: Period chart
**Reason**: Stats removed.
**Migration**: None.

### Requirement: Reading versus listening
**Reason**: Stats removed.
**Migration**: None.

### Requirement: Top genres and authors
**Reason**: Stats removed.
**Migration**: None.

### Requirement: Month calendar
**Reason**: The month calendar moves from Stats to its own Calendar tab.
**Migration**: See reading-calendar, Goal view.

### Requirement: Open a day from the calendar
**Reason**: Tapping a day no longer opens a Stats Day view.
**Migration**: See reading-calendar, Day panel.
