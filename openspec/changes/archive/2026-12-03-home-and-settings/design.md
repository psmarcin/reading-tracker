# Design

## Context

`home.js` renders a hero card (7-day page bars), three tiles and a vertical book list; backup lives in
`stats.js`; the nav in `index.html` has Today, Shelf, +, Stats. Settings data exists
(`settings.goals`, `settings.shortcuts`, `setGoal`). The target look is the canvas "v2 brief" page
(`#artboard-v2-home`, `#artboard-v2-settings`).

## Goals / Non-Goals

**Goals:** the brief's home order; settings for goal and shortcuts; a centred +; audiobook minutes out of page totals.

**Non-Goals:** theme choice and colours (later visual pass), monthly/yearly book goals, statistics redesign.

## Decisions

- **Row**: CSS scroll-snap (`overflow-x: auto; scroll-snap-type: x mandatory`), cards 150px wide, no
  library; the last card peeks so the row reads as swipeable.
- **Goal card**: SVG ring from `dayProgress` for today (capped visually at 100%, number shows the real
  value), a line naming what counted ("6 pages · 5 min audio"), streak number, 7 dots from `dayProgress`.
- **Page totals**: add a `pagesByDay` variant that skips audiobooks (or a filter flag) for page totals
  and the page milestones; minutes stay out of page numbers everywhere.
- **Settings screen** `#/settings`: steppers with typed input for goals (min 1) and shortcuts; goal
  changes call `setGoal(today)`; backup block moved as is from Stats.
- **Nav**: 5 equal grid columns, + in the third.

## Risks / Trade-offs

- Removing the page hero loses the "pages this week" glance → it stays on Stats.
- Parallel with `add-book-v2` and `pause-and-statuses`: `style.css` and `app.js` routes may conflict
  on merge; the coordinating session merges one at a time.
