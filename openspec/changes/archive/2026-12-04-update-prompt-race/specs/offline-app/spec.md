## MODIFIED Requirements

### Requirement: Update prompt
When a new version of the app has finished downloading while it is open, the app SHALL show "New version ready" with a Reload button above the content, without covering it. Reloading SHALL start the new version; ignoring it SHALL leave the current version running until the next cold start. The prompt SHALL also appear when the download finishes while the page is still loading. No prompt SHALL appear when nothing changed.

#### Scenario: After a deploy
- **GIVEN** a new version was deployed
- **WHEN** the reader opens the app online
- **THEN** the prompt appears above the 7-day card and Reload starts the new version

#### Scenario: Nothing deployed
- **WHEN** the reader opens the app and no file changed
- **THEN** no prompt appears

#### Scenario: Download ends during page load
- **GIVEN** a new version was deployed
- **WHEN** the reader reloads the app online and the new files finish downloading before the page has loaded
- **THEN** the prompt still appears once the page has loaded
