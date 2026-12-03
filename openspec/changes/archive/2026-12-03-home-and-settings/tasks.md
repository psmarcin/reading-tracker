# Tasks

## 1. Logic

- [x] 1.1 Page totals and page milestones skip audiobooks; verify `node --test logic.test.js` for "Audiobooks are not pages"

## 2. Home

- [x] 2.1 Currently Reading sideways row at the top (scroll-snap cards, tap opens the log window); verify browser checks for the in-progress scenarios
- [x] 2.2 Goal card (ring, what counted, streak, 7 goal dots, tap a day) and a visible "+ Add book"; verify browser checks for "Yesterday not logged yet", "Tap a day", "Home tiles"

## 3. Settings and nav

- [x] 3.1 Settings screen: goals (apply from today), shortcuts, backup moved from Stats; verify browser checks for all settings scenarios and "Shown on stats"
- [x] 3.2 Nav with 5 items and a centred +; verify the + is horizontally centred at 390px

## 4. Ship

- [x] 4.1 Tests pass (`node --test logic.test.js`, `node test/run.mjs --update`, `openspec validate home-and-settings --strict`); screenshots at 390px light and dark of Home and Settings match the canvas closely (done: tests and screenshots ran when merged; later changes re-ran them)
