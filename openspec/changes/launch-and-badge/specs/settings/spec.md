## ADDED Requirements

### Requirement: Icon badge setting
Where the browser supports app badges, Settings SHALL offer a toggle "Badge on the app icon" with a line saying it shows 1 on the home-screen icon while today's goal is not met, needs permission for notifications and sends none. Turning it on SHALL ask for notification permission from the tap; if refused the toggle stays off with a short message. The choice SHALL be stored as optional `settings.badge` (absent means off) and old exports SHALL stay valid. Where unsupported, the toggle SHALL not be shown.

#### Scenario: Permission granted
- **WHEN** the reader turns the toggle on and allows notifications
- **THEN** the toggle stays on and `settings.badge` is true

#### Scenario: Permission refused
- **WHEN** the reader turns the toggle on and refuses
- **THEN** the toggle is off, a message says why, and `settings.badge` is not set

#### Scenario: Unsupported browser
- **WHEN** the browser has no app badge support
- **THEN** Settings shows no badge toggle
