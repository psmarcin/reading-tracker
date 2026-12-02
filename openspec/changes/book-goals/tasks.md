# Tasks

## 1. Logic

- [x] 1.1 Add `booksFinishedIn`, `bookGoalProgress`, `paceNeeded`, `validateTarget`; accept `bookGoals` and `target` in `validateBlob`; verify `node --test logic.test.js` covers each function and the blob rules

## 2. Settings and Home

- [x] 2.1 Settings fields "Books per month" and "Books per year" (off or whole number >= 1); verify browser checks for the "Goals in settings" scenarios
- [x] 2.2 Home book-goal progress under the goal card; verify browser checks for the "Progress on Home" scenarios

## 3. Finish by

- [x] 3.1 Finish by on the book page and the daily amount on the book page and Home card; verify browser checks for the "Finish by" scenarios

## 4. Ship

- [x] 4.1 `node --test logic.test.js`, `node test/run.mjs --update`, `openspec validate --specs --strict` and `openspec validate book-goals --strict` pass; screenshots at 390px light and dark of Home, Settings and a book page
