# Tasks

## 1. Logic

- [x] 1.1 Pause end dates for 1 week and 1 month (month clamping); verify `node --test logic.test.js` cases incl. 31 Jan + 1 month

## 2. Screens

- [x] 2.1 Pause button and options sheet on a reading book's page; Resume on paused and DNF books; verify browser checks for "Pause for a week", "Quit", "Resume"
- [x] 2.2 Return paused books on open and on coming back, with one message naming them; verify browser checks for "One book back", "Several at once", "Indefinite pause"
- [x] 2.3 Shelf lists Paused and DNF books with their page reachable; verify a browser check

- [x] 2.4 "Log a day" on every book's page opens the log window for that book whatever its status; verify browser checks "log a day" for paused and DNF books

## 3. Ship

- [x] 3.1 Tests pass (unit, `node test/run.mjs --update`, `openspec validate pause-and-statuses --strict`); screenshots at 390px of the options sheet and the return message in light and dark
