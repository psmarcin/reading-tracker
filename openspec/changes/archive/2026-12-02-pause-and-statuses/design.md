# Design

## Context

`logic.js` has `setStatus(data, id, status, today, until)` (records `statusLog`) and
`returnPaused(data, today)` → `{ data, returned }`. `detail.js` shows Mark finished / DNF / Resume;
`shelf.js` lists DNF books; `app.js` renders on load and on `visibilitychange`.

## Goals / Non-Goals

**Goals:** pause options, automatic return with a message, Resume. **Non-Goals:** 2 and 3 weeks,
3 months, a custom date (next version per their brief); showing pause history.

## Decisions

- Options sheet is a small `<dialog>` like the canvas `#artboard-v2-pause`; each option shows its
  return date.
- 1 month = same day next month (`addMonths` on the date, clamped to the month's last day).
- `returnPaused` runs at start and when the app becomes visible after 5+ minutes; returned books get
  one dialog ("2 paused books are back", covers, OK); saving happens before the message.
- Shelf keeps a simple "Paused" and "DNF" section until `shelf-v2` folds them.

## Risks / Trade-offs

- The return only happens when the app is opened (no push, per their brief) → fine; the message makes it visible.
