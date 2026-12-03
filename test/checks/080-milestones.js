import { L, ok, tick, D, open, store, sh, rc, click, today, yest, v2, type, setDay, save } from './helpers.js';

export default async function () {
  // --- milestones ---
  const ms = (n, gapYesterday) => v2([{ id: 'm', title: 'Mile', totalPages: 900, createdOn: L.addDays(today, -20) }],
    Array.from({ length: n }, (_, i) => ({ bookId: 'm', date: L.addDays(today, i - n - (gapYesterday ? 1 : 0)), page: 10 * (i + 1) })));
  const mileOpen = () => D().getElementById('milestone').open;
  const logFor = async (day, page) => { await click('nav .fab'); await setDay(day); type('page', page); await save(); };
  localStorage.setItem('reading-tracker', JSON.stringify(ms(6, false))); await open('#/');
  await logFor(today, 70);
  ok('milestone: seventh day', mileOpen() && D().getElementById('milestone').textContent.includes('days in a row') && D().getElementById('milestone').textContent.includes('7'));
  await click('[data-act=milestone-close]');
  await logFor(today, 80);
  ok('milestone: no repeat', !mileOpen());
  localStorage.setItem('reading-tracker', JSON.stringify(ms(6, true))); await open('#/');
  await logFor(yest, 70);
  ok('milestone: backfill counts', mileOpen());
  await click('[data-act=milestone-close]');
  // tenth book: nine finished this year, finish the tenth
  const nine = Array.from({ length: 9 }, (_, i) => ({ id: 'f' + i, title: 'F' + i, totalPages: 100, status: 'finished', finishedOn: today.slice(0, 4) + '-01-0' + (i + 1), createdOn: today.slice(0, 4) + '-01-01' }));
  localStorage.setItem('reading-tracker', JSON.stringify(v2([...nine, { id: 't', title: 'Ten', totalPages: 100, createdOn: L.addDays(today, -5) }], [{ bookId: 't', date: L.addDays(today, -2), page: 50 }])));
  await open('#/book/t'); await click('[data-act=finish]'); await click('[data-act=recap-next]'); await click('[data-act=recap-next]'); await click('[data-act=recap-done]'); await tick(120);
  ok('milestone: tenth book after recap', !rc().open && mileOpen() && D().getElementById('milestone').textContent.includes('books this year'), D().getElementById('milestone').textContent);
  await click('[data-act=milestone-close]');

  await open('#/');
  ok('survives reload', store().books.length === 10 && !sh().open);

}
