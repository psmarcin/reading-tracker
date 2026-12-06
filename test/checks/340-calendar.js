import { L, ok, tick, D, W, open, txt, go, store, $, $$, toast, click, fill, today, yest, d2, d3, v2 } from './helpers.js';

export default async function () {
  // --- calendar: tab, Goal and Books modes, month steps, day panel, edit sheet ---
  const bk = (id, title, extra = {}) => ({ id, title, author: 'A', genre: 'Fantasy', totalPages: 400, createdOn: L.addDays(today, -90), startedOn: L.addDays(today, -90), ...extra });
  const seed = (books, entries) => localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries)));
  const ent = () => D().getElementById('entry'), sh = () => D().getElementById('log');
  const cell = (d) => $('.mcalgrid [data-date="' + d + '"]'), cells = () => $$('.mcalgrid > *');
  const step = (n) => click('[data-act=cal-step][data-step="' + n + '"]');
  const mode = (m) => click('[data-act=cal-mode][data-mode=' + m + ']');
  const longDay = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  const thisMonth = today.slice(0, 7), pmo = L.addMonths(thisMonth, -1), dd = (n) => pmo + '-' + String(n).padStart(2, '0');
  // show a day in the panel: go back a month when it is not in the current one
  const showDay = async (d) => { await open('#/calendar'); if (d.slice(0, 7) !== thisMonth) await step(-1); await click(cell(d)); };
  const edit = async (id, date, vals) => { await click('[data-act=entry-edit][data-id="' + id + '"][data-date="' + date + '"]'); fill(ent().querySelector('form'), vals); ent().querySelector('form').requestSubmit(); await tick(); };

  seed([bk('ca', 'Cal Alpha'), bk('cb', 'Cal Beta'), bk('cc', 'Cal Gamma'), bk('cd', 'Cal Delta')], [
    { bookId: 'ca', date: dd(3), page: 12 }, { bookId: 'ca', date: dd(5), page: 17 }, { bookId: 'ca', date: dd(14), page: 20 }, { bookId: 'cb', date: dd(14), page: 3 },
    { bookId: 'ca', date: dd(20), page: 22 }, { bookId: 'cb', date: dd(20), page: 5 }, { bookId: 'cc', date: dd(20), page: 2 }, { bookId: 'cd', date: dd(20), page: 2 },
  ]);
  await open('#/calendar');
  ok('calendar: tab in the bar after Today, highlighted', [...D().querySelectorAll('nav a')].map((a) => a.textContent).join() === 'Today,Calendar,Goals,Books' && $('nav a[href="#/calendar"]').hasAttribute('aria-current') && $('h1').textContent === 'Calendar');
  ok('calendar: Goal mode on the current month, next disabled, previous enabled', $('.calseg [aria-pressed=true]').textContent === 'Goal' && $('[data-act=cal-step][data-step="1"]').disabled && !$('[data-act=cal-step][data-step="-1"]').disabled);
  const nd = L.diffDays(thisMonth + '-01', L.addDays(L.addMonths(thisMonth, 1) + '-01', -1)) + 1;
  ok('calendar: padding then one cell per day, 7 columns, Monday first', $$('.mcalhead span').length === 7 && $('.mcalhead').textContent === 'MTWTFSS' && cells().length % 7 === 0 && cells().filter((c) => c.classList.contains('mday')).length === nd && cells().findIndex((c) => c.classList.contains('mday')) === L.weekdayIndex(thisMonth + '-01'));
  ok('calendar: future days are plain, not buttons', $$('.mday.future').every((c) => c.tagName === 'SPAN' && !c.dataset.act));
  ok('calendar: today is marked and chosen, nothing logged shows the empty state and Log for this day', cell(today).classList.contains('today') && cell(today).classList.contains('sel') && $('.dayp').textContent.includes('Nothing logged this day.') && !!$('.dayp [data-act=log-day]'), txt());
  { const sh = (el) => W().getComputedStyle(el.querySelector('b') || el).boxShadow + ' ' + W().getComputedStyle(el).boxShadow, ink = W().getComputedStyle(D().body).color;
    ok('calendar: chosen today has its gold ring only, no dark ring', !sh(cell(today)).includes(ink), sh(cell(today))); }
  ok('calendar: footer has streak, days met, best streak and days read this year', $$('.calfoot .pfig > div').length === 3 && $('.calfoot').textContent.includes('read in ' + today.slice(0, 4)), $('.calfoot')?.textContent);
  await step(-1);
  ok('calendar: previous month, limit reached at the first entry, next enabled, no panel until a day is tapped', $('.month b').textContent === new Date(pmo + '-01T12:00:00').toLocaleDateString('en-GB', { month: 'long' }) && $('[data-act=cal-step][data-step="-1"]').disabled && !$('[data-act=cal-step][data-step="1"]').disabled && !$('.dayp'));
  ok('calendar: cell states of a past month', cell(dd(3)).classList.contains('met') && cell(dd(5)).classList.contains('some') && cell(dd(4)).classList.contains('none') && !$$('.mday.future').length && !$('.mday.today'), cells().map((c) => c.className).join());
  ok('calendar: aria labels say date and state and contain the number', cell(dd(3)).getAttribute('aria-label') === longDay(dd(3)) + ', goal met' && cell(dd(5)).getAttribute('aria-label').endsWith(', some reading') && cell(dd(4)).getAttribute('aria-label').endsWith(', no reading'));
  ok('calendar: the 1st sits under its weekday', cells().findIndex((c) => c.dataset.date === dd(1)) === L.weekdayIndex(dd(1)));
  await click(cell(dd(14)));
  ok('calendar: tap a day shows its entries and goal share', $$('.dayp .entry').length === 2 && $('.dayp').textContent.includes('Cal Alpha') && $('.dayp').textContent.includes('Cal Beta') && $('.dayp .share').textContent.includes('60%') && !$('.dayp .share.met') && cell(dd(14)).classList.contains('sel'), txt());
  const ringOf = (el) => W().getComputedStyle(el.querySelector('b') || el).boxShadow + ' ' + W().getComputedStyle(el).boxShadow;
  const ink = W().getComputedStyle(D().body).color;
  ok('calendar: a chosen past day has the dark ring', ringOf(cell(dd(14))).includes(ink), ringOf(cell(dd(14))));
  await click(cell(dd(3)));
  ok('calendar: a met day shows a check', $('.dayp .share.met') && $('.dayp .share').textContent.includes('✓') && $('.dayp .share').textContent.includes('120%'), $('.dayp .share')?.textContent);
  await click('.dayp [data-act=log-day]');
  if (sh().querySelector('[data-act=log-pick]')) await click(sh().querySelector('[data-act=log-pick]')); // several books: pick one first
  ok('calendar: Log for this day opens the log window on that date', sh().open && sh().querySelector('.dates input').value === dd(3), sh().querySelector('.dates input')?.value);
  await click('[data-act=sheet-close]');
  await mode('books');
  ok('calendar: Books mode shows every cover of a four-book day, one of a one-book day, none on an empty day', cell(dd(20)).querySelectorAll('.cover').length === 4 && cell(dd(14)).querySelectorAll('.cover').length === 2 && cell(dd(3)).querySelectorAll('.cover').length === 1 && !cell(dd(4)).querySelector('.cover') && !$('.calfoot'));
  ok('calendar: Books cell label says how many books', cell(dd(20)).getAttribute('aria-label') === longDay(dd(20)) + ', 4 books' && cell(dd(4)).getAttribute('aria-label').endsWith(', no reading'));
  await click(cell(dd(20)));
  await click('.dayp [data-act=log-day]'); await click('[data-act=sheet-close]');
  ok('calendar: the mode is kept after the log window', $('.calseg [aria-pressed=true]').textContent === 'Books');
  await go('#/shelf'); await go('#/calendar');
  ok('calendar: the mode is kept over other screens, the month and day are not', $('.calseg [aria-pressed=true]').textContent === 'Books' && $('.month small').textContent === thisMonth.slice(0, 4) && !!cell(today) && $('.dayp h2').textContent === 'Today');
  await mode('goal'); await step(-1); await step(1);
  ok('calendar: stepping forward again returns to the current month and its today panel', !!cell(today) && $('[data-act=cal-step][data-step="1"]').disabled && $('.dayp h2').textContent === 'Today');
  // Back from a book page and routes that are gone
  await go('#/calendar'); await go('#/book/ca'); await click('.back'); await tick(100);
  ok('calendar: Back from a book page returns to the Calendar', W().location.hash === '#/calendar', W().location.hash);
  await open('#/stats');
  ok('calendar: #/stats falls to Today', !!$('.goal') && !$('h1')?.textContent.includes('Calendar'));
  await open('#/log');
  ok('calendar: #/log opens the Reading log', $('h1')?.textContent === 'Reading log' && $('nav a[href="#/calendar"]').hasAttribute('aria-current'));

  // --- the entry edit sheet, moved here from the Reading log ---
  const typo = () => seed([bk('p', 'Paper', { createdOn: d3, startedOn: d3 })], [{ bookId: 'p', date: d3, page: 300 }, { bookId: 'p', date: d2, page: 340 }, { bookId: 'p', date: yest, page: 360 }]);
  typo(); await showDay(d2);
  await edit('p', d2, { page: '330' });
  const rd = L.bookLog(store(), store().books[0]);
  ok('edit: correct a typo gives +30 and +30', rd[1].read === 30 && rd[2].read === 30 && !ent().open && $('.dayp').textContent.includes('+30 pages'), JSON.stringify(rd));
  ok('edit: Undo offered after a change', !toast().hidden);
  typo(); await showDay(d2);
  await edit('p', d2, { page: '370' });
  ok('edit: invalid change shows the range, changes nothing', ent().open && ent().querySelector('.msg').textContent.includes('between 300 and 360') && store().entries.find((e) => e.date === d2).page === 340, ent().querySelector('.msg').textContent);
  await edit('p', d2, { page: '330', minutes: 'x' });
  ok('edit: minutes must be a number', ent().open && ent().querySelector('.msg').textContent.includes('Minutes') && store().entries.find((e) => e.date === d2).page === 340);
  ent().close();
  seed([bk('p', 'Paper', { createdOn: d3, startedOn: d3 })], [{ bookId: 'p', date: d3, page: 300 }, { bookId: 'p', date: d2, page: 303, minutes: 20 }, { bookId: 'p', date: yest, page: 306 }]);
  await showDay(d2);
  const share = () => $('.dayp .share').textContent;
  ok('edit: minutes share before', share().includes('200%'), share());
  await edit('p', d2, { minutes: '35' });
  ok('edit: minutes saved, goal share updates', store().entries.find((e) => e.date === d2).minutes === 35 && share().includes('350%'), share());
  await edit('p', d2, { minutes: '' });
  ok('edit: empty minutes clears them', store().entries.find((e) => e.date === d2).minutes === null);
  seed([bk('a', 'Listen', { format: 'audio', totalPages: 600 })], [{ bookId: 'a', date: yest, page: 65, minutes: 40 }]);
  await showDay(yest);
  ok('day panel: audiobook entry shows minutes listened and minutes spent', $('.dayp .entry').textContent.includes('+65 min listened') && $('.dayp .entry .spent').textContent === '40 min', $('.dayp .entry').textContent);
  await click('[data-act=entry-edit]');
  ok('edit: audiobook sheet has hours and minutes, prefilled', ent().querySelector('[name=h]').value === '1' && ent().querySelector('[name=m]').value === '5' && !ent().querySelector('[name=page]'));
  fill(ent().querySelector('form'), { h: '1', m: '30' }); ent().querySelector('form').requestSubmit(); await tick();
  ok('edit: audiobook position saved as minutes', store().entries[0].page === 90 && store().entries[0].minutes === 40);
  typo(); await showDay(yest);
  await click('[data-act=entry-edit][data-date="' + yest + '"]');
  await click('#entry [data-act=entry-delete]');
  ok('delete: entry gone, toast with Undo', store().entries.length === 2 && !ent().open && !toast().hidden && !$('.dayp .entry'));
  await click('#toast [data-act=undo]');
  ok('delete: Undo brings the entry back', store().entries.length === 3 && $$('.dayp .entry').length === 1);
  await click('[data-act=entry-edit]');
  const els = [...ent().querySelectorAll('input, button')];
  ok('edit sheet: inputs 16px or more, targets 44px or more', els.every((e) => parseFloat(W().getComputedStyle(e).fontSize) >= 16 && e.getBoundingClientRect().height >= 44) && els.every((e) => W().getComputedStyle(e).touchAction === 'manipulation'), els.map((e) => e.name || e.dataset.act).join());
  ent().close();
  ok('calendar: day cells, entry rows and buttons are 44px or more', [...$$('.mday:is(button)'), ...$$('button.entry'), ...$$('.dayp .logday'), ...$$('.calseg button')].every((e) => e.getBoundingClientRect().height >= 44));
  ok('calendar: no sideways overflow at 390px', D().documentElement.scrollWidth <= 390, D().documentElement.scrollWidth);
}
