## Context

Commit 51fac29 removed `js/log.js` when Calendar replaced Stats. The entry edit sheet (`dlgEntry`, `openEdit`, `saveEntry`, `deleteFromSheet`, actions `entry-edit`, `entry-close`, `entry-delete`, submit `entry-save`) now lives in `calendar.js` and works from any screen, because `app.js` uses delegation and the dialog is in `index.html`.

## Decisions

- **New `js/log.js` with only the list screen.** It exports `logScreen` and `actions` (`log-more`, `log-back`) and reuses `entryRow` from `calendar.js` (exported) instead of copying it. The edit sheet stays in `calendar.js`; no duplication.
- **State.** `view.logShown` (days on screen, 30 at a time) returns to `ui.js`, reset by `resetRouteView()`. `logEditing` already exists.
- **Routing.** `log` joins the screen map and `pushed()` (so it slides, and the edge strip shows). The Calendar tab stays marked on `#/log`. `log-back` follows `goals-back`: `history.back()` when the previous route is an in-app screen, else `#/calendar`. The previous-route allow-list includes `log` for `book-back` so a book opened from the log returns to it.
- **Entry point.** A 44px row "Reading log ›" (a link, `a.logrow`, panel style) between the Calendar heading and the Goal | Books switch, so it is visible without scrolling at 390px.
- **Add book on Books.** Books heading becomes a `.ghead` row (as Goals): `h1` left, a link button `a.btn.add` "+ Add book" right, at least 44px high. Today drops the bottom button; the empty-state welcome block gets its own "+ Add book" link.
- **Old address.** `#/log` opens the log again; `#/stats` still falls to Today.

## Risks

- A book edit sheet saved from the log re-renders the log (`render()` reads the hash), so the list stays in place; `logShown` is not reset by `render()`, only by route change.
