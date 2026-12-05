## RENAMED Requirements

- FROM: `### Requirement: Sync now on desktop`
- TO: `### Requirement: Sync now in Settings`

## MODIFIED Requirements

### Requirement: Sync now in Settings
While sync is on and not paused, the Sync panel in Settings SHALL offer Sync now. Pressing it SHALL sync as pull to refresh does; while it runs the button SHALL say "Syncing…" and be disabled, and then a toast SHALL say what happened, with no Undo. Today SHALL show no sync button.

#### Scenario: Sync now
- **WHEN** the reader presses Sync now in Settings
- **THEN** the button says Syncing… until the sync ends, and then a toast says what happened
