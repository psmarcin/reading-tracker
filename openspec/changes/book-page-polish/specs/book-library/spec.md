## ADDED Requirements

### Requirement: Book page header with a long title
The book page header SHALL align the cover to the top of the title block and SHALL use a smaller title size for a title longer than 40 characters. A title SHALL never overflow the screen width.

#### Scenario: Long title
- **GIVEN** a book with a title of 60 characters
- **WHEN** the reader opens its page at 390px width
- **THEN** the cover top matches the title top and the title does not overflow

#### Scenario: Short title
- **GIVEN** a book with a short title
- **THEN** the title keeps its normal size

### Requirement: Cover photos fill their box
A cover photo SHALL fill its box with no padding or frame in every place covers are shown. Generated title covers SHALL keep their padding.

#### Scenario: Photo in a month slot
- **GIVEN** a book with a cover photo in a Goals month slot
- **THEN** the image covers the full cover box, with no padding

#### Scenario: Generated cover
- **GIVEN** a book without a photo
- **THEN** its cover keeps its padded title text
