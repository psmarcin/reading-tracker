# Proposal

## Why

Their brief asks for Title, Author, Cover, Format and Total pages (or total duration) in the main form,
with a cover photo from their phone, and Genre, Series and Source under a folded "More options". The
same form edits a book. The fields exist in the data since `data-model-v2`; the form still asks only
title and pages.

## What Changes

- Add book form: Title, Author, Cover (optional photo), Format (Paperback, E-book, Audiobook), Total
  pages or Total duration (h and min), and a folded More options with Genre, Series (name and number)
  and Source. All required except cover and More options.
- Edit book: the same form for an existing book, reached from its page.
- Cover photos: picked from the phone, shrunk on the device, shown wherever a cover appears; books
  without a photo keep the generated cover.
- Genre and Source are pick lists; placeholder lists until the reader sends the real ones.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `book-library`: adding a book gains author, format, duration and details; covers can be photos;
  books can be edited with the same form.

## Impact

`add.js` (form for add and edit, route `#/edit/<id>`), `ui.js` (cover shows the photo), `detail.js`
(link to edit; the old inline edit form goes), `logic.js` (`validateBook` for the new fields),
`style.css`, `test/smoke.html`. Export files grow with photos.
