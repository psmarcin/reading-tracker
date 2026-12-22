import { L, ok, tick, D, W, open, go, $, $$, click, today, yest, d3, v2, seed, sh, toast, type, save, setDay, pressed, msg, openBook } from './helpers.js';
import { CHANGES } from '../../js/changes.js';

// --- phone-recording-fixes: default day, future date, saved message, entry sheet focus, one heading per day, book page line ---
export default async function () {
  const bk = (id, title, extra = {}) => ({ id, title, author: 'Au', totalPages: 400, createdOn: L.addDays(today, -20), ...extra });
  const at = (hour) => { W().Date.prototype.getHours = () => hour; };
  const close = () => click('[data-act=sheet-close]');
  const books = [bk('y', 'Has Yesterday'), bk('n', 'Not Yesterday')], entries = [{ bookId: 'y', date: yest, page: 60 }, { bookId: 'n', date: d3, page: 50 }];

  // the default day before and after noon
  await seed(books, entries); at(8);
  await openBook('Has Yesterday');
  ok('default day: morning, yesterday already logged, still Yesterday', pressed() === 'Yesterday', pressed()); await close();
  await openBook('Not Yesterday');
  ok('default day: morning, yesterday free, Yesterday', pressed() === 'Yesterday', pressed()); await close();
  await click('nav [data-act=log-open]'); await click('[data-act=log-pick][data-id=y]');
  ok('default day: also when the book is picked in the window', pressed() === 'Yesterday', pressed()); await close();
  at(15); await openBook('Not Yesterday');
  ok('default day: afternoon, Today', pressed() === 'Today', pressed());

  // a future date keeps the chosen day
  await setDay(yest); await setDay(L.addDays(today, 1));
  ok('future date: the day stays and the window says why', pressed() === 'Yesterday' && msg() === 'Pick today or an earlier day.', pressed() + ' ' + msg());
  await setDay(today);
  ok('future date: the message goes with the next pick', msg() === '' && pressed() === 'Today', msg());

  // the saved message names another day
  type('page', 60); await save();
  ok('saved message: today is not named', toast().textContent.includes('in Not Yesterday') && !toast().textContent.includes(' for '), toast().textContent);
  await seed(books, entries); at(15);
  await openBook('Not Yesterday'); await setDay(yest); type('page', 75); await save();
  ok('saved message: for yesterday', toast().textContent.includes('Saved · +25 pages in Not Yesterday for yesterday'), toast().textContent);
  await openBook('Has Yesterday'); await setDay(d3); type('page', 20); await save();
  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(d3));
  ok('saved message: an older day by its date', toast().textContent.includes('+20 pages in Has Yesterday for ' + day), toast().textContent);

  // the entry window opens without the keyboard
  await go('#/log');
  await click('[data-act=entry-edit]');
  const entry = D().getElementById('entry');
  ok('entry window: the window is focused, not a field', entry.open && D().activeElement === entry, D().activeElement?.outerHTML.slice(0, 80));
  await click('[data-act=entry-close]');

  // What's new: one heading per day
  await go('#/settings'); await click('[data-act=news]'); await tick();
  const shown = CHANGES.slice(0, 5), heads = $$('#news h3').map((h) => h.textContent);
  ok('whats-new: one heading per day', heads.length === new Set(shown.map((c) => c.version.slice(0, 10))).size && new Set(heads).size === heads.length, heads.join());
  ok('whats-new: every item, newest first', $$('#news li').map((l) => l.textContent).join('|') === shown.flatMap((c) => c.items).join('|'));
  await click('[data-act=news-close]');

  // the book page's position line
  localStorage.setItem('reading-tracker', JSON.stringify(v2([bk('d', 'Stopped', { format: 'audio', totalPages: 767, status: 'dnf' }), bk('p', 'Paper', { totalPages: 199 })],
    [{ bookId: 'd', date: yest, page: 76 }, { bookId: 'p', date: yest, page: 116 }])));
  await open('#/book/d');
  const line = () => $$('#app p.muted').map((p) => p.textContent);
  ok('book page: a DNF audiobook says At', line().includes('At 1 h 16 min of 12 h 47 min (10%)'), line().join('|'));
  await go('#/book/p');
  ok('book page: a paper book says At page', line().includes('At page 116 of 199 (58%)'), line().join('|'));
}
