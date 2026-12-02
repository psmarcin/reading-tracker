import { L, ok, open, txt, store, today, yest } from './helpers.js';

export default async function () {
  // --- old data (version 1) is set aside, never deleted or converted ---
  const aside = () => Object.keys(localStorage).filter((k) => k.startsWith('reading-tracker-unreadable-'));
  for (const k of aside()) localStorage.removeItem(k);
  const v1 = JSON.stringify({ version: 1, books: [{ id: 'o', title: 'Old book', totalPages: 300, startPage: 0, status: 'reading', finishedOn: null, rating: null, createdOn: L.addDays(today, -9) }], entries: [{ bookId: 'o', date: yest, page: 120 }] });
  localStorage.setItem('reading-tracker', v1); await open('#/');
  ok('old data: app starts empty', txt().includes('Start with one book') && store().version === 2 && store().books.length === 0 && store().entries.length === 0);
  ok('old data: kept aside untouched', aside().length === 1 && localStorage.getItem(aside()[0]) === v1);
  await open('#/');
  ok('old data: set aside once', aside().length === 1 && txt().includes('Start with one book'));
  for (const k of aside()) localStorage.removeItem(k);

}
