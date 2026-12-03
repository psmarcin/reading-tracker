## ADDED Requirements

### Requirement: Month goals are per month
The monthly book goal SHALL be stored per month (an optional map from month to a whole number of at least 1) and SHALL be set on the month page. Today's month row SHALL use the current month's own goal and SHALL show nothing for a month with no goal. The yearly goal SHALL be set on the year page, off or a whole number of at least 1, off by default.

#### Scenario: New month, no goal yet
- **GIVEN** a goal of 3 for November and none for December
- **WHEN** December starts
- **THEN** Today shows no month row until a December goal is set

#### Scenario: Each month keeps its goal
- **GIVEN** November with goal 3 and December set to 5
- **THEN** November's page still shows 3 and December's shows 5

#### Scenario: Old data stays valid
- **GIVEN** an export or saved data with only the former single month goal, or with none
- **THEN** it is accepted, and an export with a month map is accepted too

#### Scenario: Bad stored month goal
- **WHEN** an import has a month key that is not YYYY-MM or a goal that is not a whole number of at least 1
- **THEN** the import is refused as invalid settings and nothing is changed

## REMOVED Requirements

### Requirement: Goals in settings
**Reason**: the month and year goals are set on the Goals tab's month and year pages, and the month goal is now per month; Settings no longer shows them.
**Migration**: the stored year goal keeps its place and meaning. The stored single month goal keeps applying to the current month until the reader sets that month's goal (see goals-tab, Set a month's goal).
