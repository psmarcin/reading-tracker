import { L, ok, tick, W, open, txt, go, store, toast, click, yest, d3, v2 } from './helpers.js';

export default async function () {
// --- finish credit (old finished books) and Settings wording ---
  const seedF = (books, entries) => localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries)));
  const fb = (id, title, extra = {}) => ({ id, title, author: 'A', totalPages: 662, createdOn: d3, startedOn: d3, status: 'finished', finishedOn: yest, ...extra });
  const changeFinished = async (id) => { await go('#/book/' + id); await click('[data-act=date-edit][data-field=finish]'); await click('form[data-act=date-save] button:not([type])'); };
  const short = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  seedF([fb('CA', 'Old finished'), fb('CB', 'At total'), fb('CC', 'Audio old', { format: 'audio', totalPages: 359 })],
    [{ bookId: 'CA', date: d3, page: 640 }, { bookId: 'CB', date: d3, page: 662 }, { bookId: 'CC', date: d3, page: 300 }]);
  await open('#/');
  await changeFinished('CA');
  const ea = store().entries.filter((e) => e.bookId === 'CA');
  ok('finish credit: Change then Save on Finished adds the 22 missing pages on that date', ea.at(-1).date === yest && ea.at(-1).page === 662 && store().books[0].finishedOn === yest && L.countedOn(store(), yest).pages === 22, JSON.stringify(ea));
  ok('finish credit: a toast says what was counted', !toast().hidden && toast().textContent.includes('Counted the last 22 pages on ' + short(yest)), toast().textContent);
  await changeFinished('CA');
  ok('finish credit: saving again adds nothing more', store().entries.filter((e) => e.bookId === 'CA').length === 2, '');
  await go('#/'); await tick(); 
  const before = store().entries.length;
  await changeFinished('CB');
  ok('finish credit: a book at its total adds nothing', store().entries.length === before && store().entries.filter((e) => e.bookId === 'CB').length === 1 && store().books[1].finishedOn === yest);
  await changeFinished('CC');
  ok('finish credit: audiobook credits the missing minutes', L.currentPage(store(), store().books[2]) === 359 && L.countedOn(store(), yest).audioMinutes === 59, JSON.stringify(store().entries.filter((e) => e.bookId === 'CC')));

  // Settings wording: Backup text follows sync, paused says it once
  const SK = 'reading-tracker-sync';
  const syncOn = (extra = {}) => localStorage.setItem(SK, JSON.stringify({ server: 'https://sync.example', code: L.makeCode(), lastOk: new Date().toISOString(), dirty: false, error: null, ...extra }));
  const backup = () => [...W().document.querySelectorAll('section.panel')].find((s) => s.querySelector('h2').textContent === 'Backup').textContent.replace(/\s+/g, ' ');
  const count = (s, t) => s.split(t).length - 1;
  localStorage.removeItem(SK); await open('#/settings');
  ok('wording: sync off, Backup says the data lives only on this phone', backup().includes('lives only on this phone'), backup());
  syncOn(); await open('#/settings');
  ok('wording: sync on, Backup says sync keeps an encrypted copy and Export is a second copy', backup().includes('Sync keeps an encrypted copy off this phone') && backup().includes('second copy') && !backup().includes('lives only'), backup());
  syncOn({ paused: true }); await open('#/settings');
  ok('wording: sync paused says so once', count(txt(), 'Sync is paused') === 1, txt());
}
