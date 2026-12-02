## ADDED Requirements

### Requirement: Uploads never stall
An upload SHALL give up after 30 seconds and be retried like any failed upload. A pending change SHALL be uploaded right away when the app goes to the background.

#### Scenario: Hung request
- **GIVEN** sync is on and the server never answers
- **WHEN** 30 seconds pass
- **THEN** Settings says uploads are failing and the next change uploads again

#### Scenario: Backgrounded soon after a change
- **WHEN** the reader logs a day and leaves the app within 10 seconds
- **THEN** the upload starts as the app goes to the background

### Requirement: Pause after a reset
When the app had to set its saved data aside and start empty, sync SHALL pause instead of uploading, so the server copy is kept. Settings SHALL say sync is paused because the data on this phone was reset, and offer Restore from sync and Resume sync. Resume SHALL upload the current data.

#### Scenario: Unreadable data on open
- **GIVEN** sync is on and the saved data cannot be read
- **WHEN** the app starts empty and the reader adds a book
- **THEN** nothing is uploaded and Settings says sync is paused
