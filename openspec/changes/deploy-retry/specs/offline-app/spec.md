## ADDED Requirements

### Requirement: Deploy retries a late artifact
A push to main that passed the checks SHALL deploy even when GitHub lists the uploaded site a few seconds late: the deploy step SHALL retry once after a pause before failing.

#### Scenario: Artifact listed late
- **GIVEN** the site upload succeeded
- **WHEN** the first deploy attempt reports no artifact named github-pages
- **THEN** a second attempt runs 30 seconds later and the site is published
