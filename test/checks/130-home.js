import { L, ok, tick, W, open, txt, go, store, $, $$, sh, click, today, seed } from './helpers.js';

export default async function () {
  // --- home and settings ---
  const iso = (n) => L.addDays(today, n);
  const days = (id, n, per, from = -n) => Array.from({ length: n }, (_, i) => ({ bookId: id, date: iso(from + i), page: per * (i + 1) }));
  const bk = (id, title, extra = {}) => ({ id, title, totalPages: 500, createdOn: iso(-40), ...extra });
  const dot = (n) => $('.dots7 .dot[data-date="' + iso(n) + '"]');

  // Currently Reading: row, order, estimate
  await seed([bk('a', 'Older'), bk('b', 'Newer')], [{ bookId: 'a', date: iso(-3), page: 40 }, { bookId: 'b', date: iso(-1), page: 30 }]);
  ok('row: two books, most recently logged first', $$('.reading button.row').length === 2 && $('.reading button.row b').textContent === 'Newer', $('.reading').textContent);
  ok('rows: stacked vertically, full width', $$('.reading .row')[1].getBoundingClientRect().top >= $$('.reading .row')[0].getBoundingClientRect().bottom && $('.reading .row').getBoundingClientRect().width > W().innerWidth * 0.8 && !$('.rail'));
  ok('rows: position and percent', $('.reading .row .pos').textContent === 'p. 30 of 500' && $('.reading .row').textContent.includes('6%'), $('.reading .row').textContent);
  const pos = (x, y) => { const a = $(x), b = $(y); if (!a || !b) throw new Error('missing ' + (a ? y : x)); return !!(a.compareDocumentPosition(b) & 4); };
  ok('home order: streak card, reading rows, no Add book', pos('.goal', '.reading') && !$('a.add') && !$('.hero, .tiles'));
  await click('.reading button.row');
  ok('card opens that book\'s log window', sh().open && sh().querySelector('h2').textContent === 'Newer'); await click('[data-act=sheet-close]');
  await seed([bk('e', 'Paced', { totalPages: 554 })], days('e', 14, 25));
  ok('estimate shown', $('.reading .row small.est').textContent === '204 left · about 9 days', $('.reading .row small.est').textContent);
  await seed([bk('f', 'Fresh', { totalPages: 400 })], [[-3, 60], [-2, 120], [-1, 180], [0, 250]].map(([n, page]) => ({ bookId: 'f', date: iso(n), page })));
  ok('estimate: a book started 4 days ago counts only its own days', $('.reading .row small.est').textContent === '150 left · about 3 days', $('.reading .row small.est').textContent);
  await seed([bk('o', 'One log', { totalPages: 400 })], [{ bookId: 'o', date: today, page: 60 }]);
  ok('estimate: shown from the first log', $('.reading .row small.est').textContent === '340 left · about 6 days', $('.reading .row small.est').textContent);
  await seed([bk('n', 'Quiet')], [{ bookId: 'n', date: iso(-20), page: 40 }]);
  ok('no recent reading: pages left, no estimate', $('.reading .row small.est').textContent === '460 left', $('.reading .row small.est').textContent);
  await seed([bk('au', 'Listen', { format: 'audio', totalPages: 600 })], [{ bookId: 'au', date: iso(-1), page: 100 }]);
  ok('audiobook row: position and time left', $('.reading .row .pos').textContent === '1 h 40 min of 10 h 00 min' && $('.reading .row small.est').textContent.startsWith('8 h 20 min left'), $('.reading .row').textContent);

  // goal card
  await seed([bk('g', 'Goal')], days('g', 5, 10, -6));
  ok('yesterday not logged yet', $$('.dots7 .met').length === 5 && dot(-1).classList.contains('open') && $('.ring b').textContent === '0%' && dot(0).classList.contains('today'), $('.dots7').textContent);
  await click(dot(-3));
  ok('tap a day opens the log window for it', sh().open && sh().querySelector('.dates input').value === iso(-3) && sh().querySelector('.dates .other.on'), sh().querySelector('.dates input')?.value);
  await click('[data-act=sheet-close]');
  await seed([bk('g', 'Goal')], [...days('g', 12, 10, -12), { bookId: 'g', date: iso(0), page: 126 }]);
  ok('home tiles: 60% and a 12-day streak', $('.ring b').textContent === '60%' && $('.streak b').textContent === '12' && $('.counted').textContent === '6 pages', $('.goal').textContent);
  await seed([bk('p', 'Paper'), bk('au', 'Listen', { format: 'audio', totalPages: 600 })], [{ bookId: 'p', date: iso(0), page: 20 }, { bookId: 'au', date: iso(0), page: 30 }]);
  ok('audiobooks are not pages: home shows both measures apart', $('.counted').textContent === '20 pages · 30 min audio', $('.counted').textContent);
  await go('#/calendar');
  ok('audiobooks are not pages: the day panel shows pages and minutes apart', $('.dayp').textContent.includes('+20 pages') && $('.dayp').textContent.includes('+30 min listened') && L.pagesByDay(store())[today] === 20, $('.dayp')?.textContent);
  await go('#/');
  await seed([], []);
  ok('no books: welcome and goal card, no row', !$('.reading') && !!$('.goal') && txt().includes('Start with one book'));

  // navigation
  const fab = $('nav .fab').getBoundingClientRect();
  ok('nav: five items, + in the middle', $$('nav > a').length === 4 && [...$('nav').children].indexOf($('nav .fab')) === 2 && Math.abs(fab.left + fab.width / 2 - W().innerWidth / 2) <= 1, fab.left + fab.width / 2 + ' vs ' + W().innerWidth / 2);
  ok('nav: columns do not overflow', $('nav').scrollWidth <= $('nav').clientWidth + 1);

  // settings
  await seed([bk('s', 'Set')], [{ bookId: 's', date: iso(-1), page: 12 }]);
  await go('#/settings');
  ok('settings: no tab is current (it opens from Goals)', !$('nav [aria-current]') && txt().includes('Daily goal'));
  const set = (name, v) => { const i = $('[name="' + name + '"]'); i.value = String(v); i.dispatchEvent(new Event('change', { bubbles: true })); return tick(); };
  ok('settings: yesterday met at 12 of 10', L.isMet(L.dayProgress(store())[iso(-1)]));
  await set('goal-pages', 20);
  ok('raise the goal: from today, yesterday stays met', L.goalOn(store().settings, today).pages === 20 && L.goalOn(store().settings, iso(-1)).pages === 10 && L.isMet(L.dayProgress(store())[iso(-1)]) && $('[name="goal-pages"]').value === '20', JSON.stringify(store().settings.goals));
  await set('goal-minutes', 0);
  ok('goal below 1 rejected', !!$('#set-msg').textContent && L.goalOn(store().settings, today).minutes === 10, $('#set-msg').textContent);
  await set('goal-minutes', 'abc');
  ok('goal not a number rejected', !!$('#set-msg').textContent && L.goalOn(store().settings, today).minutes === 10);
  await click('[data-act=step][data-field="goal-minutes"][data-d="1"]');
  ok('stepper adds one', L.goalOn(store().settings, today).minutes === 11 && $('[name="goal-minutes"]').value === '11');
  await click('[data-act=step][data-field="goal-minutes"][data-d="-1"]'); await click('[data-act=step][data-field="goal-minutes"][data-d="-1"]');
  await set('goal-minutes', 1); await click('[data-act=step][data-field="goal-minutes"][data-d="-1"]');
  ok('stepper stops at 1', L.goalOn(store().settings, today).minutes === 1);
  await set('book-0', 5); await set('book-1', 20); await set('audio-0', 7); await set('audio-1', 40);
  ok('shortcuts stored, two each', JSON.stringify(store().settings.shortcuts) === '{"book":[5,20],"audio":[7,40]}', JSON.stringify(store().settings.shortcuts));
  await set('book-1', 0);
  ok('shortcut below 1 rejected', store().settings.shortcuts.book[1] === 20 && !!$('#set-msg').textContent);
  ok('settings inputs are 16px or more, targets 44px or more', [...$$('.stepper input, .stepper button')].every((e) => parseFloat(W().getComputedStyle(e).fontSize) >= 16 && e.getBoundingClientRect().height >= 44 && e.getBoundingClientRect().width >= 44));
  await go('#/'); await click('nav .fab'); await click('#log .pick, [data-act=sheet-close]'); 
  if (!sh().open) await click('nav .fab');
  ok('log window offers the new shortcuts', sh().querySelector('.shorts').textContent.replace(/\s+/g, '') === '+5+20', sh().querySelector('.shorts').textContent); await click('[data-act=sheet-close]');
  localStorage.removeItem('reading-tracker-exported');
  await go('#/settings');
  ok('backup: never, in settings', txt().includes('Last backup never'));
  W().navigator.canShare = () => true; W().navigator.share = async () => {};
  await click('#app [data-act=export]'); await tick(60);
  ok('export from settings: last backup today', localStorage.getItem('reading-tracker-exported') === today && txt().includes('Last backup today'));
  await go('#/calendar');
  ok('calendar does not hold backup', !txt().includes('Backup') && !$('[data-act=import]'));
  // the book page has no Log a day, whatever its status (logging stays on Today and the + button)
  {
    const base = store(), bk = base.books.find((x) => x.status === 'reading') || base.books[0];
    for (const st of ['reading', 'paused', 'dnf', 'finished']) {
      const blob = L.setStatus(JSON.parse(localStorage.getItem('reading-tracker')), bk.id, st, today, null);
      localStorage.setItem('reading-tracker', JSON.stringify(blob)); await open('#/book/' + bk.id);
      ok('no Log a day: none on a ' + st + ' book', !$('[data-act=log-book]') && !txt().includes('Log a day'));
    }
  }

}
