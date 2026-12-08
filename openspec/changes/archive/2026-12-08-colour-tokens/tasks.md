## 1. Palette and roles

- [x] 1.1 Palette block and light-dark role tokens in `style.css`; drop the dark copies
- [x] 1.2 Shadow, scrim and cover shade tokens replace loose literals
- [x] 1.3 `settings.js` and `make-splash.mjs` read the palette

## 2. Guard and checks

- [x] 2.1 `files.test.js` fails on colour literals outside the palette
- [x] 2.2 `tokHex` helper; checks 470, 480, 570 read resolved colours
- [x] 2.3 Full runs pass; before/after screenshots pixel-identical in light and dark
