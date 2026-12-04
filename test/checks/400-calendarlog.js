import { L, ok, tick, D, W, open, txt, go, store, $, $$, toast, click, fill, today, yest, d2, v2 } from './helpers.js';

// --- calendar-log-and-tidy: Reading log from the Calendar, one way to Settings, Add book on Books ---
export default async function () {
  const bk = (id, title, extra = {}) => ({ id, title, author: 'A', totalPages: 900, createdOn: L.addDays(today, -90), startedOn: L.addDays(today, -90), ...extra });
  const seed = (books, entries) => localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries)));
  const ent = () => D().getElementById('entry');
  const tall = (el) => el.getBoundingClientRect().height >= 44;

  // Calendar row
  seed([bk('a', 'Alpha'), bk('b', 'Beta', { format: 'audio', totalPages: 600 })], [{ bookId: 'a', date: d2, page: 40 }, { bookId: 'a', date: yest, page: 55, minutes: 20 }, { bookId: 'b', date: yest, page: 30 }]);
  await open('#/calendar');
  const row = $('a.logrow');
  const r = row.getBoundingClientRect();
  ok('log row: Reading log link on the Calendar, 44px, visible without scrolling at 390', row.textContent.includes('Reading log') && row.getAttribute('href') === '#/log' && tall(row) && r.bottom < 844, JSON.stringify(r));

  // the screen
  await click(row);
  ok('log: opens #/log with the heading, Back and edge strip, Calendar tab marked', W().location.hash === '#/log' && $('h1').textContent === 'Reading log' && !!$('button.back[data-act=log-back]') && !D().getElementById('edge').hidden && $('nav a[href="#/calendar"]').hasAttribute('aria-current'));
  const days = $$('.dayp');
  ok('log: days newest first with labels', days.length === 2 && days[0].querySelector('h2').textContent === 'Yesterday' && days[1].querySelector('h2').textContent !== 'Today', days.map((d) => d.querySelector('h2').textContent).join('|'));
  ok('log: yesterday lists both books with amounts and the goal share', days[0].querySelectorAll('button.entry').length === 2 && days[0].textContent.includes('+15 pages') && days[0].textContent.includes('+30 min listened') && days[0].querySelector('.share').textContent.includes('%'), days[0].textContent.replace(/\s+/g, ' '));
  ok('log: entry rows are 44px or more', $$('button.entry').every(tall));
  ok('log: no sideways overflow at 390', D().documentElement.scrollWidth <= 390);

  // edit from the log
  await click($('button.entry[data-id=a][data-date="' + yest + '"]'));
  ok('log: an entry opens the edit sheet', ent().open);
  fill(ent().querySelector('form'), { page: '60' });
  ent().querySelector('form').requestSubmit(); await tick();
  ok('log: save updates the list and offers Undo', !ent().open && W().location.hash === '#/log' && $$('.dayp')[0].textContent.includes('+20 pages') && !toast().hidden);
  await click($('button.entry[data-id=a][data-date="' + yest + '"]'));
  await click(ent().querySelector('[data-act=entry-delete]'));
  ok('log: delete removes the entry', !ent().open && !store().entries.some((e) => e.bookId === 'a' && e.date === yest));

  // Back
  await click('.back'); await tick(100);
  ok('log: Back returns to the Calendar', W().location.hash === '#/calendar' && $('h1').textContent === 'Calendar', W().location.hash);
  await open('#/log'); await click('.back'); await tick(100);
  ok('log: opened directly, Back goes to the Calendar', W().location.hash === '#/calendar', W().location.hash);

  // book opened from the log returns to it
  await open('#/calendar'); await click('a.logrow'); await tick(100);
  W().location.hash = '#/book/a'; await tick(150);
  await click('.back'); await tick(150);
  ok('log: Back from a book returns to the log', W().location.hash === '#/log', W().location.hash);

  // paging
  seed([bk('p', 'Paged', { totalPages: 2000 })], Array.from({ length: 35 }, (_, i) => ({ bookId: 'p', date: L.addDays(today, -35 + i), page: 10 * (i + 1) })));
  await open('#/log');
  ok('log: 30 days at first, Show older adds the rest', $$('.dayp').length === 30 && !!$('[data-act=log-more]'));
  await click('[data-act=log-more]');
  ok('log: all 35 days after Show older, button gone', $$('.dayp').length === 35 && !$('[data-act=log-more]'));
  await go('#/calendar'); await go('#/log');
  ok('log: the shown count resets on a new visit', $$('.dayp').length === 30);
  seed([], []); await open('#/log');
  ok('log: empty state', txt().includes('Nothing logged yet'));

  // Goals: one way to Settings
  await open('#/goals');
  ok('goals: daily card has no Edit link; the gear is the one way to Settings', !$('.ghd .edit') && $$('#app a[href="#/settings"]').length === 0 && $$('#app [data-act=open-settings]').length === 1);

  // Books: Add book in the heading row
  seed([bk('a', 'Alpha')], []);
  await open('#/shelf');
  const add = $('.ghead a.add'), h1 = $('.ghead h1');
  ok('books: + Add book in the heading row, right of the title, 44px', !!add && add.textContent.trim() === '+ Add book' && tall(add) && add.getBoundingClientRect().left > h1.getBoundingClientRect().right - 1 && add.getAttribute('href') === '#/add');
  await click(add);
  ok('books: Add book opens the form', W().location.hash === '#/add' && $('h1').textContent === 'Add book');

  // Today: only in the empty state
  seed([bk('a', 'Alpha')], []);
  await open('#/');
  ok('today: no Add book button while a book is being read', !$('a.add') && !txt().includes('+ Add book'));
  seed([], []); await open('#/');
  ok('today: empty state keeps one Add book button', $$('a.add').length === 1 && !!$('.welcome a.add') && tall($('.welcome a.add')));
}
