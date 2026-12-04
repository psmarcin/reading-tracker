## 1. Tokens

- [x] 1.1 Add `--accent-big`, `--star`, `--gold-line` to light, dark and prefers-color-scheme blocks
- [x] 1.2 Switch `.lead b`, `.recap-big` and any other large `--accent-ink` number to `--accent-big`

## 2. Stars and ring

- [x] 2.1 Stars (`.rate`, `.stars`, `.qs`, year grid, finish sheet) use `--star` with a `--gold-line` outline on filled stars; add the filled-state hook in `js/ui.js`
- [x] 2.2 `.dot.today` and `.mday.today` rings use `--gold-line`; text uses stay on `--today`

## 3. Checks

- [x] 3.1 Add `test/checks/470-lightcolours.js` (computed light colours and contrast ratios; dark unchanged)
- [x] 3.2 Run logic and files tests, `node test/run.mjs --update`, axe clean
- [x] 3.3 Screenshots at 390px light and dark
