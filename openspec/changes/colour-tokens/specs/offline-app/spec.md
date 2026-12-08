## ADDED Requirements

### Requirement: One colour palette
Every literal colour SHALL be declared once, in the palette at the top of `style.css`. Styles SHALL use role tokens that pick a palette entry for light and for dark. Scripts SHALL read palette entries by name. The theme-color metas and the manifest SHALL use palette colours. A check SHALL fail on a colour literal anywhere else.

#### Scenario: A stray colour
- **WHEN** a rule or script declares a colour literal outside the palette
- **THEN** `node --test test/files.test.js` fails naming the line

#### Scenario: Looks unchanged
- **WHEN** the reader opens Today, Books, Calendar, a month page or Settings in light or dark
- **THEN** they look exactly as before the change
