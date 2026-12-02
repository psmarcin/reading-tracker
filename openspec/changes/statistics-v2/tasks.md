# Tasks

- [ ] 1.1 Pure functions `periodRange`, `shiftPeriod`, `dayTotals`, `periodStats`, `periodSeries`, `dayEntries`, `topCounts` in `logic.js`; verify `node --test logic.test.js` covers Monday weeks, month lengths including February, year, totals and top genres and authors
- [ ] 1.2 Period switch with previous and next, default Week, never into the future, reset on leaving Stats; verify browser checks for the "Period switch" scenarios
- [ ] 1.3 Period figures (pages, minutes listened, minutes spent, goal days, books finished with covers); verify browser checks for the "Period figures" scenarios
- [ ] 1.4 Period chart for Day, Week, Month and Year replacing the 12-week chart and the calendar; verify browser checks for the "Period chart" scenarios
- [ ] 1.5 Reading versus listening split and top genres and authors for Month and Year; verify browser checks for the matching scenarios
- [ ] 2.1 Tests pass (`node --test logic.test.js`, `node test/run.mjs --update`, `openspec validate statistics-v2 --strict`, `openspec validate --specs --strict`); screenshots at 390px of Week, Month, Year and Day, light and dark
