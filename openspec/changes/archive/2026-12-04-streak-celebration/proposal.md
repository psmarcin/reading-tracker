## Why

The reader's previous app showed a full-screen streak card each day she reached her daily goal, and she liked it. Today only streak steps (7, 30, 100, 365) get a card, so most days pass without a moment of reward.

## What Changes

- A save that makes today's daily goal met for the first time today shows a full-screen card: a flame, the streak count after the save, "Today's goal reached", a four-day track and "Tap to continue". Tapping anywhere closes it.
- It uses the milestone machinery: a new derived milestone `day:YYYY-MM-DD` (today only). It fires once per day, never on open, import or restore, and never for edits to past days.
- One card per action: a finished-book milestone outranks it; it outranks page milestones and absorbs streak 7/30/100/365 (the card shows that step's line).
- A streak of 1 still shows the card ("1 day streak").
- Motion (number pop, falling confetti) only when the system allows motion.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `milestones`: MODIFIED "Milestones" and "Celebrate when crossed".

## Impact

- `js/logic.js` (`milestones`, `crossed` rank, `STREAK_LINES`), `js/recap.js` (card, tap to close, recap queueing), `style.css`, `test/make-demo.mjs` (expected card), `js/logic.test.js`, `test/checks/500-streak-celebration.js`.
- No data shape or version change; nothing stored.
