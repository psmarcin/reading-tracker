# Design

## Context

`detail.js` renders the header, actions (Finish / Pause / Resume, Log a day, Edit book), and a
table log with inline edit and delete. `recap.js` uses `rateButtons` (whole stars). Books carry
`startedOn` (null), `finishedOn`, `rating` (validated in quarter steps), `note` since `data-model-v2`.
Canvas: `#artboard-v2-book`, `#artboard-v2-book-read`, `#artboard-v2-finish`.

## Decisions

- **Quarter stars**: one shared control in `ui.js`: five star buttons (whole number) and three small
  buttons (+¼ +½ +¾); display via a CSS gradient mask so partial stars render without images.
- **Dates**: `startedOn ?? first entry date`; editing writes `startedOn`; Finished edits `finishedOn`.
  Both via `<input type="date">` in a small inline form like the log rows.
- **Note**: a `<textarea>` saved on blur and on Save; shown in the recap's last card and on the page.
- **Folded log**: `<details>` with the count in the summary; opens automatically while editing a row.

## Risks / Trade-offs

- Parallel with `shelf-v2` (partial stars on the shelf) → this change owns the star helper in `ui.js`;
  `shelf-v2` only calls it. Merge book-page-v2 first.
