## Context

- `todayLine(b, v)` (js/sheet.js:116) shows `#todayline` for a reading book with a target on today's date. `read` is the typed position minus the start of day (`pageBounds(...).min`), or `p.read` when nothing valid is typed. It hides for `p.passed`.
- `paceNeeded` (js/logic.js:430) returns `{ need, read, done }`; `done` is `read >= need` for the saved position only. The Today row uses it (js/home.js:17).
- `saveBook` (js/add.js:92) builds `fields` and `more`, validates with `L.validateBook`, then `L.newBook` for a new book. The edit path `Object.assign(book, fields, more)` never touches `target`.
- `openRecap` (js/recap.js:30) renders into the `#recap` dialog and calls `showModal()`. The dialog has no `autofocus` element, so the browser focuses the first focusable control, the × button.

## Decisions

1. **Done is computed from the previewed read.** The line previews the typed position, so `p.done` (saved position only) would lag. Use `read >= p.need` with the same `read` the line prints. This is the same rule as `paceNeeded.done`, applied to the preview. Wording done: "Today <b>4 / 2</b> pages <span aria-hidden>✓</span> on track for 16 Dec"; not done: unchanged. The line gets class `done` (`color: var(--ok)`, as `.card .st.done`, style.css:87). `--ok` is #167a42 on light cards and #5fd3a1 on dark: both pass 4.5:1 (to be confirmed with the axe run).
2. **Add form: one optional date, after Current page, outside "More options".** A deadline is a main decision, and the Today row shows it at once. `<label>Finish by <small>(optional)</small> <input type="date" name="target" min="${today()}">`. On save: `validateTarget(value, today())`; an error goes to `setMsg` and nothing is saved. A non-empty value sets `target` on the new book. Edit form: field not rendered, `target` not read, so an existing target survives an edit (a test pins this). Alternative: also show it in the edit form; rejected, the book page already edits and clears it with its own message handling.
3. **Target for a book that starts finished or at its end.** Not special-cased: `paceNeeded` returns null when nothing is left, so no line shows. A new book is always `reading`, so the target is valid for it.
4. **Focus the sheet, not a control.** Give `#recap` `tabindex="-1"` and call `dlgRecap.focus()` right after `showModal()`; the sheet has `outline: none` for its own `:focus` (it is a container, not a control). Alternative: `autofocus` on the rating control; rejected, the first rating button would show the ring for a keyboard-driven open and the star row is not the obvious first target. Keyboard users still Tab into the × and the other controls, which keep `:focus-visible`. Dialog focus trapping and Escape are native and unchanged.

## Risks / Trade-offs

- `dlgRecap.focus()` after `showModal()` moves focus once on open; re-renders on a rating tap still replace the buttons (existing behaviour, out of scope).
- A screen reader announces the dialog by its label (`aria-labelledby="recap-title"`, index.html:43) when the dialog itself is focused, which is what we want.
- The add-form field is one more input on a short form; it is optional and native, so cost is low.
