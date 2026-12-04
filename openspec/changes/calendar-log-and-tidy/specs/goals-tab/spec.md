## MODIFIED Requirements

### Requirement: Settings from the gear
The Goals tab SHALL have a gear button, labelled Settings, that opens the Settings screen. It SHALL be the only control on the tab that opens Settings; the daily goal card SHALL be read-only and SHALL NOT link to Settings. Settings SHALL have a Back control that returns to the screen the reader came from, or to Goals when opened directly, and the edge swipe SHALL do the same.

#### Scenario: Open and leave
- **WHEN** the reader taps the gear on Goals and then Back
- **THEN** Settings opens, then Goals is shown again

#### Scenario: One way in
- **WHEN** the reader looks at the daily goal card
- **THEN** it shows no Edit link and only the gear opens Settings
