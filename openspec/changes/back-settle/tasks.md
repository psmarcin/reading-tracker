## 1. Settle before the slide

- [x] 1.1 In the `js/app.js` hashchange handler, wait until `scrollY` holds for two frames (at most 150 ms) before reading it and starting the slide; skip if a newer route change came meanwhile
- [x] 1.2 Save a tab screen's scroll from the settled value when a pushed screen opens

## 2. Checks

- [x] 2.1 `test/checks/580-back-settle.js`: a scroll right after Back never misplaces the list during the slide
- [x] 2.2 Logic, files and full browser runs pass
