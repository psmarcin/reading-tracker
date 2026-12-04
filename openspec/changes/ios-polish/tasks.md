## 1. Changes

- [x] 1.1 `style.css`: `main` top padding `env(safe-area-inset-top) + 2rem`; `body::before` strip in `--bg`
- [x] 1.2 `style.css`: tab bar outline and frosted background behind `@supports`
- [x] 1.3 `index.html`: format-detection meta
- [x] 1.4 numeric inputs: `enterkeyhint="done"`

## 2. Verify

- [x] 2.1 `test/checks/430-iospolish.js`; `node test/run.mjs --update` passes; screenshots at 390px light and dark
