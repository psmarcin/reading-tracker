import { L, ok, store, $, today, imp, seed, open, d2 } from './helpers.js';

export default async function () {
  // import round trip, from Settings with one book read and one in progress
  await seed([{ id: 'r', title: 'Read one', totalPages: 200, status: 'finished', finishedOn: d2, rating: 4, createdOn: d2 }, { id: 'p', title: 'Reading one', totalPages: 300, createdOn: d2 }], [{ bookId: 'p', date: d2, page: 30, minutes: 25 }]);
  await open('#/settings');
  const snap = localStorage.getItem('reading-tracker');
  await imp('nope');
  ok('import garbage rejected', $('#backup-msg').textContent.includes('Nothing was changed') && localStorage.getItem('reading-tracker') === snap);
  const oldExport = JSON.stringify({ version: 1, books: [{ id: 'o', title: 'Old', totalPages: 100, startPage: 0, status: 'reading', finishedOn: null, rating: null, createdOn: today }], entries: [] });
  await imp(oldExport);
  ok('old export rejected', $('#backup-msg').textContent.includes('wrong version') && $('#backup-msg').textContent.includes('Nothing was changed') && localStorage.getItem('reading-tracker') === snap, $('#backup-msg').textContent);
  await imp(JSON.stringify(L.emptyData()));
  ok('import replaces', store().books.length === 0 && store().version === 2);
  await imp(snap);
  ok('import round trip', localStorage.getItem('reading-tracker') === JSON.stringify(JSON.parse(snap)));

}
