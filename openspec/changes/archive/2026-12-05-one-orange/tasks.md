# Tasks

## 1. One orange

- [x] 1.1 Light `--accent` becomes #e8622c; remove `--accent-big` and `--accent-big-card` from both themes and use `var(--accent)` in `style.css` and `js/recap.js`; verify with 570 checks (button, Log button, meter fill, Books count and streak track share one colour in light, contrast holds) and the updated 470 checks

## 2. Lead alignment

- [x] 2.1 `.lead` uses `align-items: center`; verify with a 570 check that the text's vertical middle is within 3px of the count's

## 3. Verify

- [x] 3.1 `node --test js/logic.test.js`, `node --test test/files.test.js` and `node test/run.mjs --update` pass (axe in light and dark included); `openspec validate one-orange --strict` passes; screenshots of Books and Today in light
