## Context

Today (read from the code):

- `recap.js` holds a module-level `recap` object `{id, step, date, rating, note}` (recap.js:28) and renders step 1 (title), 2 (numbers from `L.finishStats`, logic.js:384), 3 (rating, note, date, Done, Not finished yet) into the full-screen `#recap` dialog (index.html:43; style.css:217).
- Entry points call `openRecap(book, date)`: `saveSheet` when the saved day's page equals total (sheet.js:194), `finishSheet` (sheet.js:198), and the book page `finish` action (detail.js:118, default date = last entry date).
- "Done" (recap.js:70) sets status, calls `finishRest`, stores rating and note, saves, queues a milestone in `view.recapPending`, closes, renders and shows the Undo toast. The dialog's `close` handler (recap.js:27) shows the pending milestone, so it also fires after "Not finished yet".
- The date input has id `recap-date`; `app.js:68` routes its change to `recapDate`, which refuses a day before the last logged day (`validateFinished`).
- The quarter-star control `rateControl` (ui.js:43) is shared with the book page.

## Goals / Non-Goals

**Goals:** one sheet, one decision; same data result as today; milestones still appear after it; no data change.
**Non-Goals:** new stats, a new finish flow for the book page, renaming the module.

## Decisions

1. **One bottom sheet, same dialog element.** Keep `recap.js`, the `#recap` dialog and the `recap` state object, drop `step`. Render once: cover (size m) and title, "How was it?" with `rateControl`, note textarea, "Finished on" date row, "Done" and "Not finished yet". Style it like the log window sheet rather than the full-screen card, so the page behind stays visible and the keyboard rules from the log window apply (Done inside the scrolling sheet, not pinned). Alternative: keep it full-screen; rejected as heavier than "one short sheet".
2. **Drop the numbers and `finishStats`.** Remove the function, its test (logic.test.js:432) and the `.dots`, `.recap-tiles` styles; keep `.recap-big`, `.recap-actions` which the milestone card uses (recap.js:19-20). The audiobook "Listened" variant disappears with it. Check imports of `ordinal`, `hm`, `fmt` in `recap.js` after the cut.
3. **Finish date always visible, default unchanged.** Entry date from the log window, last entry date from the book page. The existing validation (`recapDate`) stays; the date input keeps `min` = last logged day and `max` = today.
4. **Dismissing the sheet (Escape, backdrop) means "Not finished yet".** Same as today: nothing is finished, a typed entry stays saved, the pending milestone still shows (recap.js:27).
5. **Rating and note unchanged.** Quarter steps via `L.rateStep`; re-render on each tap keeps the typed note because the note lives in `recap.note`.
6. **Action names.** `recap-next` is removed; `recap-rate`, `recap-note`, `recap-done`, `recap-cancel` and the `recap-date` input keep their names, so only the tests that clicked `recap-next` change.
7. **Milestone order unchanged.** `view.recapPending` and the "keep the bigger one" rule (recap.js:81) stay.

## Risks / Trade-offs

- Reader loses the "you read it in N days" moment. Accepted by the redesign; the calendar and year grid carry history.
- Six existing check modules click the old steps; missing one fails the run loudly, so the risk is effort, not silent breakage.
- `validateBlob` is not touched, so no risk to saved data.

## Open Questions

Decisions for the owner to confirm are listed in the proposal review: numbers dropped entirely, bottom sheet rather than full-screen, Escape means not finished, module/dialog names kept, date row always shown.
