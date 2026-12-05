## ADDED Requirements

### Requirement: Pull to refresh on Today
While sync is on, pulling down from the top of the Today screen SHALL show a ring that follows the finger, and letting go past the threshold SHALL sync now: upload a waiting change, then fetch a newer copy as an automatic pull does. The ring SHALL spin while syncing, and a toast SHALL say whether the data was updated, was up to date, or why it could not sync. Other tabs, an open sheet or sync off SHALL not react.

#### Scenario: Newer copy
- **GIVEN** the other device logged today
- **WHEN** the reader pulls down on Today and lets go
- **THEN** today's reading appears and the toast says "Updated from your other device."

#### Scenario: Nothing new
- **WHEN** the reader pulls to refresh with nothing newer on the server
- **THEN** the toast says "Up to date."

#### Scenario: Short pull
- **WHEN** the reader lets go before the ring is ready
- **THEN** nothing is synced
