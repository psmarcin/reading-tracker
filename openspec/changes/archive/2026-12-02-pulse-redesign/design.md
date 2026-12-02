# Design

## Context

The app is a static PWA (vanilla HTML, CSS, JS, no build, no dependencies) with one JSON blob in
`localStorage`. All figures derive from entries via pure functions in `logic.js` with `node --test`
coverage. The current UI is the terracotta theme with a one-book log sheet. The target look is the
"Pulse" direction on the design canvas (https://claude.ai/artifact/BRWKthMdkU7DHhRnLGLApw#page-pulse)
backed by `docs/reports/Reading tracker UX best practices.md`.

## Goals / Non-Goals

**Goals:**
- Match the Pulse screens: home hero + tiles + books, log sheet with steppers, day-bar backfill,
  finish recap, shelf summary, stats.
- Keep data shape, validation and streak rules unchanged.

**Non-Goals:**
- Book metadata or real covers (link import stays the next separate change).
- Daily goals, reminders, year-in-review, colour themes beyond Pulse light/dark.

## Decisions

- **Palette as CSS custom properties**, one set per scheme:
  dark `--bg #0d1322`, `--card #161e33`, `--card2 #1d2742`, `--text #eef1f8`, `--muted #9ba4ba`,
  `--line #283351`, `--accent #ff7a59`, `--accent-text #1c0c06`, `--today #ffc463`, `--ok #5fd3a1`;
  light `--bg #ffffff`, `--card #f3f4f8`, `--card2 #e9ecf4`, `--text #121826`, `--muted #596275`,
  `--line #dfe3ec`, `--accent #e4572e`, `--accent-text #ffffff`, `--today #b7791f`, `--ok #1f8a5a`.
  Contrast of every text pair checked with the WCAG formula. The proposed light accents failed
  (coral #e4572e 3.4:1 on cards), so light mode uses `--accent #c2410c` (4.7:1), `--today #8f5b0c`
  (5.2:1) and `--ok #167a42` (4.9:1); dark mode passes as proposed (lowest pair 5.9:1).
- **System fonts only**: `-apple-system, system-ui` at weights 700–800 with `tabular-nums` for
  numbers. The mockups' Inter Tight is not loaded: a web font would need caching and adds nothing on
  iPhone, where SF is the closest match anyway.
- **Navigation**: fixed floating bar (Today, Shelf, centre Log button, Stats) with safe-area padding.
  Book detail and Add book stay hash routes.
- **Log sheet** stays one `<dialog>`. State: `{date, title, focusId, values: {bookId: page}}`.
  Rows for all reading books; the focused row shows steppers and an `inputmode="numeric"` input;
  other rows show their value and focus on tap. Save validates every changed row with the existing
  `validatePage`, writes all via `upsertEntry` only if all pass. Save button inside the sheet (iOS
  keyboard does not resize the viewport); keep the existing `visualViewport` lift.
- **Undo** keeps a deep copy of the data blob taken just before a save or finish; the toast's Undo
  writes it back. One level only, cleared when the toast goes. Alternative (event log) rejected: more
  code for one level of undo.
- **Finish recap**: one full-screen `<dialog>` with three steps rendered from `finishStats`; "Add to
  shelf" applies status, finish date and rating. Replaces the current finish dialog.
- **New pure functions in `logic.js`** (all take `today`): `daysReadInYear(days, today)`,
  `weeklyTotals(days, today, 12)`, `monthDays(days, today)`, `pace(data, book, today, 14)`,
  `estimatedFinish(data, book, today)`, `finishStats(data, book, finishedOn)`,
  `coverColor(title)` (string hash into a fixed list of 8 muted colours readable under white text).
- **Covers** are a `<span>` with background colour, a darker spine gradient and the title clamped to
  4 lines; sizes via a CSS variable.
- **Home bar heights** scale to the largest day of the 7 (minimum height for non-zero days); an open
  yesterday is a dashed outline; zero days are an empty track (neutral, never red).
- **Theme colours** in `<meta name="theme-color">` and manifest switch to the Pulse grounds.
  The app icon stays as is for now.

## Risks / Trade-offs

- The all-books sheet replaces the one-book flow the reader liked → the focused row keeps a single-book
  log to one tap on a book plus Save; revisit after a week of use.
- Big UI rewrite → logic stays in tested pure functions; browser smoke checks rewritten for the new
  flow before deploy.
- Dark-first look may feel heavy in daylight → light palette follows the system.
- Big numbers can turn into pressure → zero states and missed days stay neutral, copy never loss-framed.
- iOS keyboard and date picker behaviour still unverified on their phone → carried over as phone checks.
