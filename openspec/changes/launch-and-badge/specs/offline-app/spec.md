## ADDED Requirements

### Requirement: Launch screens
The app SHALL offer an `apple-touch-startup-image` for each current iPhone portrait size, in light and dark, showing the page background with the app icon centred and nothing else. Each link SHALL carry the device width, height, pixel ratio, portrait orientation and colour scheme as its media query, and point to an existing PNG whose pixel size is in its file name. The images SHALL be deployed but not precached.

#### Scenario: Link matches file
- **WHEN** the page head is read
- **THEN** every startup image link points to a file under `icons/splash/` whose name gives its pixel size, and whose media query matches that size at its pixel ratio

#### Scenario: Both looks
- **WHEN** the links are listed
- **THEN** each size has one light and one dark link
