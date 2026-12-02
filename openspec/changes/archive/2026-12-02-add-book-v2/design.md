# Design

## Context

`add.js` renders title / total pages / current page; `detail.js` has an inline "Edit title or pages"
form; `ui.js` `cover()` draws the generated cover; books carry `author`, `format`, `genre`,
`series`, `source`, `cover` (null) since `data-model-v2`. Canvas: `#artboard-v2-add-book`.

## Goals / Non-Goals

**Goals:** the brief's form, edit with the same form, cover photos. **Non-Goals:** Goodreads or link import,
filtering by source (shelf change), the real Genre and Source lists (the reader will send them).

## Decisions

- **One form** for add and edit: `#/add` and `#/edit/<id>`; detail's inline edit form is removed.
- **Cover storage**: shrink with a canvas to 240px wide JPEG at quality 0.7 (about 15-25 KB) and store
  the data URL in `book.cover`. ponytail: stays inside the one blob and the export; `localStorage`
  (about 5 MB) holds a couple of hundred covers; move covers to IndexedDB if that ever gets close.
- **Pick lists**: `GENRES` and `SOURCES` arrays in one file (`lists.js`) with placeholders, so the reader's lists
  drop in without touching the form.
- **Audiobook duration**: two inputs (h, min) stored as minutes in `totalPages` (field names kept).
- **Format switch**: a segmented control; switching between pages and duration clears the total.

## Risks / Trade-offs

- Big photos and slow phones → shrinking happens once on pick; a failure keeps the generated cover.
- Covers inflate exports → acceptable; a cover is a few dozen KB.
- Runs in parallel with `home-and-settings` and `pause-and-statuses`: `detail.js` overlaps with the
  pause change (different parts); the coordinating session merges one at a time.
