## ADDED Requirements

### Requirement: Lookup prefers the matching edition
When Open Library names the edition that best matches the query, a result SHALL show and fill that edition's title and cover instead of the work's. Without a matched edition, or when it lacks a title or cover, the work's SHALL be used.

#### Scenario: Translation by ISBN
- **GIVEN** an ISBN of a translated edition that Open Library knows
- **WHEN** the reader searches for it and picks the result
- **THEN** the row and the filled Title show the translation's title, and its cover is used, not the original's

#### Scenario: No matched edition
- **WHEN** a result has no matched edition
- **THEN** it shows and fills the work's title and cover as before

### Requirement: A picked result uses its edition's page count
After a pick with Paperback or E-book selected, when the result names a matched edition, Total pages SHALL be replaced by that edition's own page count if Open Library has one. When it has none or the request fails, the first value SHALL stay. With Audiobook selected, no edition details SHALL be requested.

#### Scenario: Edition page count
- **GIVEN** the format is Paperback and a result whose work has a median of 400 pages and whose matched edition has 408
- **WHEN** the reader picks it
- **THEN** Total pages reads 408

#### Scenario: Edition without page count
- **WHEN** the matched edition has no page count, or its details cannot be loaded
- **THEN** Total pages keeps the work's page count

#### Scenario: Audiobook
- **GIVEN** the format is Audiobook
- **WHEN** the reader picks a result with a matched edition
- **THEN** no edition details are requested

## MODIFIED Requirements

### Requirement: Add waits for a picked cover
When the reader taps Add while a picked result's edition page count or cover is still downloading, Add SHALL show "Adding…" and wait for them, at most 8 seconds each, then save the book once, with what arrived. Leaving the form while Add waits SHALL add nothing.

#### Scenario: Slow cover
- **GIVEN** the reader picked a result whose cover takes 2 seconds to arrive
- **WHEN** the reader taps Add at once
- **THEN** Add shows "Adding…", and when the cover arrives the book is added with it

#### Scenario: Slow edition pages
- **GIVEN** the reader picked a result whose edition page count takes a moment to arrive
- **WHEN** the reader taps Add at once
- **THEN** the book is added with the edition's page count

#### Scenario: Slow cover fails
- **GIVEN** Add is waiting for a cover
- **WHEN** the download fails, or the reader taps Add again
- **THEN** the book is added once, without a cover

#### Scenario: Cancel while waiting
- **GIVEN** Add is waiting for a cover
- **WHEN** the reader taps Cancel
- **THEN** no book is added
