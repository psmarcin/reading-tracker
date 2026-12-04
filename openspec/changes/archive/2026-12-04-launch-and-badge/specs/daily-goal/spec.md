## ADDED Requirements

### Requirement: Badge follows today's goal
With the icon badge on and permission granted, the app SHALL set the badge to 1 when today's goal is not met and clear it when it is met. It SHALL update when the page is hidden, on page hide and after each save, and clear the badge when the setting is turned off. Failures SHALL never break the app.

#### Scenario: Goal unmet
- **GIVEN** the badge on and today below 100%
- **WHEN** the page is hidden
- **THEN** the badge is set to 1

#### Scenario: Goal met
- **GIVEN** the badge on and today at 100% or more
- **WHEN** the page is hidden
- **THEN** the badge is cleared
