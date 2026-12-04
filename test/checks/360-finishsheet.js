import { L, ok, tick, D, W, open, go, store, $, sh, rc, toast, click, today, yest, d2, v2, type, openBook, setDay, save } from './helpers.js';

// --- finish-rating: one sheet from every entry point, no numbers card ---
export default async function () {
  const seed = (books, entries) => { localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries))); return open('#/'); };
  const mk = (id, title, extra = {}) => ({ id, title, author: 'Au', totalPages: 300, createdOn: L.addDays(today, -9), ...extra });
  const sheetOnly = () => rc().open && rc().classList.contains('sheet') && rc().textContent.includes('How was it?') && !/Reading days|You read it in|Continue|Best day/.test(rc().textContent);
  const rate = async (n, q) => { if (n) await click('[data-act=recap-rate][data-n="' + n + '"]'); for (let i = 0; i < (q || 0); i++) await click('[data-act=recap-rate][data-q="1"]'); };

  // entry point 1: saving the last page
  await seed([mk('a', 'Alpha')], [{ bookId: 'a', date: d2, page: 100 }]);
  await openBook('Alpha'); await setDay(yest); type('page', 300); await save();
  ok('finish sheet: saving the last page opens one sheet, no numbers card', sheetOnly());
  ok('finish sheet: Done is inside the scrolling sheet', rc().querySelector('.actions [data-act=recap-done]') !== null && !!rc().querySelector('[data-act=recap-cancel]'));
  ok('finish sheet: date defaults to the saved day', $('#recap-date').value === yest);
  await rate(3); await click('[data-act=recap-rate][data-q="2"]');
  const note = rc().querySelector('textarea'); note.value = 'Quiet ending'; note.dispatchEvent(new Event('input', { bubbles: true }));
  await click('[data-act=recap-done]');
  ok('finish sheet: quarter-step rating and note saved', store().books[0].status === 'finished' && store().books[0].rating === 3.5 && store().books[0].note === 'Quiet ending' && !rc().open, JSON.stringify(store().books[0]));
  ok('finish sheet: Added to Books toast offers Undo', !toast().hidden && toast().textContent.includes('Added to Books'));
  await click('[data-act=undo]');
  ok('finish sheet: Undo restores the reading book', store().books[0].status === 'reading' && store().books[0].rating === null && store().books[0].finishedOn === null);

  // entry point 2: Finished in the log window; not finished yet and Escape keep the book reading and the entry
  await seed([mk('b', 'Bravo')], [{ bookId: 'b', date: d2, page: 100 }]);
  await openBook('Bravo'); await setDay(yest); type('page', 250); await click('[data-act=log-finish]');
  ok('finish sheet: Finished in the log window opens the same sheet', sheetOnly() && $('#recap-date').value === yest);
  await click('[data-act=recap-cancel]');
  ok('finish sheet: Not finished yet keeps the book reading and the typed entry', !rc().open && store().books[0].status === 'reading' && store().entries.some((e) => e.date === yest && e.page === 250));
  await openBook('Bravo'); await setDay(yest); type('page', 260); await click('[data-act=log-finish]');
  rc().dispatchEvent(new Event('cancel', { cancelable: true })); rc().close(); await tick(60);
  ok('finish sheet: closing it as Escape does keeps the book reading and the entry', !rc().open && store().books[0].status === 'reading' && store().entries.some((e) => e.date === yest && e.page === 260));

  // entry point 3: the book page, date refusal before the last logged day
  await seed([mk('c', 'Charlie')], [{ bookId: 'c', date: yest, page: 280 }]);
  await go('#/book/c'); await click('[data-act=finish]');
  ok('finish sheet: Finish on the book page opens the same sheet', sheetOnly() && $('#recap-date').value === yest);
  ok('finish sheet: date limits are last logged day and today', $('#recap-date').min === yest && $('#recap-date').max === today);
  { const p = $('#recap-date'); p.value = d2; p.dispatchEvent(new Event('change', { bubbles: true })); }
  ok('finish sheet: a day before the last logged day is refused', $('#recap-date').value === yest);
  { const p = $('#recap-date'); p.value = today; p.dispatchEvent(new Event('change', { bubbles: true })); }
  await click('[data-act=recap-done]');
  ok('finish sheet: a later finish date is taken and logs the rest', store().books[0].finishedOn === today && store().entries.some((e) => e.date === today && e.page === 300), JSON.stringify(store().entries));

  // milestone shows after the sheet closes
  const nine = Array.from({ length: 9 }, (_, i) => ({ id: 'f' + i, title: 'F' + i, totalPages: 100, status: 'finished', finishedOn: today.slice(0, 4) + '-01-0' + (i + 1), createdOn: today.slice(0, 4) + '-01-01' }));
  await seed([...nine, mk('t', 'Tenth', { totalPages: 100 })], [{ bookId: 't', date: d2, page: 50 }]);
  await go('#/book/t'); await click('[data-act=finish]');
  ok('finish sheet: the milestone waits while the sheet is open', !D().getElementById('milestone').open);
  await click('[data-act=recap-done]'); await tick(120);
  ok('finish sheet: tenth-book milestone shows after the sheet closes', !rc().open && D().getElementById('milestone').open && D().getElementById('milestone').textContent.includes('books this year'));
  await click('[data-act=milestone-close]');
}
