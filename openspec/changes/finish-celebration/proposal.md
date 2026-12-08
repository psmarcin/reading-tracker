## Why

Finishing a book is the biggest moment in the app, but today it ends with a toast. The reader asked for a finish animation with congratulations and confetti.

## What Changes

- After Done on the finish sheet, a full-screen card: a confetti burst falling over the whole card (random position, delay, speed and drift per piece), the book's cover lifting in, "Congratulations!", "You finished <title>", what it took ("352 pages in 20 days", or "7 h 44 min listened in 9 days" for audiobooks), the rating stars when rated, and "N books this year" (or "in <year>" for a finish date in another year). "Tap to continue", or a tap anywhere, closes it.
- A milestone crossed by the same Done (today's goal with the streak, a streak or page milestone, the 10th/25th/50th book) becomes one line on this card instead of a second card.
- Not finished yet, closing the sheet, or Escape show no card. The "Added to Books" toast with Undo stays as it is.
- Reduced motion: no confetti and no lift or pop; the card is the same.

## Capabilities

### New Capabilities

### Modified Capabilities
- `milestones`: a finish card after Done that carries any milestone crossed with it.

## Impact

- `js/recap.js` (card, close-handler order), `js/logic.js` (`finishSummary`, unit test), `style.css` (card and burst confetti). New check `620-finish-celebration.js`. No data change.
