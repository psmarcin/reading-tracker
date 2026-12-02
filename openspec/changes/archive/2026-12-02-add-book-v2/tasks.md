# Tasks

## 1. Logic and lists

- [x] 1.1 `validateBook` for author, format, duration and details; `lists.js` with placeholder genres and sources; verify `node --test logic.test.js` cases incl. "Too few pages" and the audiobook duration

## 2. Form

- [x] 2.1 Add and edit form in the brief's order with the format switch, h + min duration, folded More options; route `#/edit/<id>`; remove detail's inline edit; verify browser checks for every "Add a book manually", "More options" and "Edit book details" scenario
- [x] 2.2 Cover photo: pick, shrink to 240px JPEG, store, show everywhere, remove; verify browser checks for "Pick a photo" (with a test image) and "Remove it", and the export still imports

## 3. Ship

- [x] 3.1 Tests pass (unit, `node test/run.mjs --update`, `openspec validate add-book-v2 --strict`); screenshots at 390px of add (paperback and audiobook) and edit, light and dark
