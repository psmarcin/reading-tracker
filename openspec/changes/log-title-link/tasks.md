## 1. Link

- [x] 1.1 `js/sheet.js`: wrap the header cover and `.who` block in `<a class="who-link" href="#/book/ID">` (id escaped by `html`)
- [x] 1.2 `style.css`: `.who-link` keeps the header layout (flex, gap, inherits colour, no underline, `touch-action: manipulation`)

## 2. Verify

- [x] 2.1 `test/checks/380-loglink.js`: the header links to the book page; tapping it closes the window and opens the book; Back returns to Today
- [x] 2.2 `node --test js/logic.test.js`, `node --test test/files.test.js`, `node test/run.mjs --update` pass; screenshot at 390px
