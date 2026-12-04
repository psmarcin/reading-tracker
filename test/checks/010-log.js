import { L, ok, tick, W, open, txt, go, store, $, $$, sh, toast, click, fill, today, yest, d2, d3, type, calc, msg, openBook, setDay, pressed, save, S } from './helpers.js';

export default async function () {
  await open();
  ok('first run', txt().includes('Start with one book') && $$('.dots7 .dot').length === 7 && $('.ring b').textContent === '0%');
  await click('nav .fab');
  ok('Log with no books goes to add', W().location.hash === '#/add');
  let form = $('form[data-act=add]');
  fill(form, { title: 'Wind', author: 'Patrick Rothfuss' }); form.requestSubmit(); await tick();
  ok('add: missing total rejected', $('.msg').textContent.includes('total') && !store());
  fill(form, { title: 'Wind', author: 'Patrick Rothfuss', totalPages: '662', startPage: '400' }); form.requestSubmit(); await tick();
  await go('#/add'); form = $('form[data-act=add]'); fill(form, { title: 'Klara <i>', author: 'Kazuo Ishiguro', totalPages: '303' }); form.requestSubmit(); await tick();
  const [wind, klara] = store().books; S.wind = wind; S.klara = klara;
  ok('two books listed, escaped, cover colour stable', $$('button.book').length === 2 && txt().includes('Klara <i>') && $('button.book .cover').getAttribute('style').includes(L.coverColor(wind.title)) || $$('button.book .cover')[1].getAttribute('style').includes(L.coverColor(wind.title)));

  // --- log window: one book ---
  await openBook('Wind');
  ok('opened from a book: that book, no list', sh().open && sh().querySelector('h2').textContent === 'Wind' && !sh().querySelector('.picks'));
  const seq = [...sh().querySelectorAll('.dates, [name=page], .shorts, [name=minutes], #calc, [data-act=log-finish], .save')].map((e) => (e.matches('.dates') ? 'date' : e.name === 'page' ? 'page' : e.matches('.shorts') ? 'short' : e.name === 'minutes' ? 'min' : e.id === 'calc' ? 'calc' : e.matches('.save') ? 'save' : 'fin'));
  ok('form order', seq.join() === 'date,page,short,min,calc,save,fin', seq.join());
  ok('Finished below Save, one column, no steppers', sh().querySelector('.actions [data-act=log-finish]') && sh().querySelector('.actions .save') && sh().querySelector('.save').getBoundingClientRect().bottom <= sh().querySelector('[data-act=log-finish]').getBoundingClientRect().top && Math.abs(sh().querySelector('.save').getBoundingClientRect().width - sh().querySelector('[data-act=log-finish]').getBoundingClientRect().width) < 2 && !sh().querySelector('[data-n="-1"], [data-n="1"]'));
  ok('day defaults by clock', pressed() === (new Date().getHours() < 12 ? 'Yesterday' : 'Today'));
  ok('no future dates', sh().querySelector('.dates input').max === today);
  ok('shortcuts from settings', sh().querySelector('.shorts').textContent.replace(/\s+/g, '') === '+10+25');
  ok('minutes start empty without pace', sh().querySelector('[name=minutes]').value === '');
  await setDay(yest);
  await click('[data-act=short][data-n="25"]');
  ok('shortcut adds to the current position', sh().querySelector('[name=page]').value === '425' && calc().startsWith('+25 pages'), calc());
  type('page', 410); await click('[data-act=short][data-n="10"]');
  ok('shortcut adds to the typed value', sh().querySelector('[name=page]').value === '420');
  type('page', 650); await click('[data-act=short][data-n="25"]');
  ok('shortcut clamps to the last page', sh().querySelector('[name=page]').value === '662');
  type('page', 414);
  ok('live pages read and goal share', calc().includes('+14 pages') && calc().includes('140%'), calc());
  type('page', 424); type('minutes', 30);
  ok('typed minutes count toward the share', calc().includes('+24 pages') && calc().includes('300%'), calc());
  type('page', 700); await save();
  ok('invalid page stores nothing and shows the range', sh().open && store().entries.length === 0 && msg().includes('between 400 and 662'), msg());
  type('page', 424); type('minutes', 'x'); await save();
  ok('invalid minutes stores nothing', sh().open && store().entries.length === 0 && msg().includes('Minutes'), msg());
  type('minutes', 30); await save();
  ok('save stores page and minutes', !sh().open && JSON.stringify(store().entries) === JSON.stringify([{ bookId: wind.id, date: yest, page: 424, minutes: 30 }]), JSON.stringify(store().entries));
  ok('toast with undo', !toast().hidden && toast().textContent.includes('+24 pages'), toast().textContent);
  await click('[data-act=undo]');
  ok('undo a log', store().entries.length === 0 && toast().hidden);

  // nothing typed: no save
  await openBook('Klara'); await save();
  ok('nothing typed is not saved', sh().open && store().entries.length === 0 && msg().includes('Enter the page'), msg());
  await click('[data-act=sheet-close]');

  // two books: each by its own Save; the list puts the most recently logged first
  await openBook('Klara'); await setDay(d2); type('page', 40); await save();
  await openBook('Wind'); await setDay(yest); type('page', 424); await save();
  ok('two books, each by its own Save', store().entries.length === 2 && store().entries.find((e) => e.bookId === klara.id).date === d2 && store().entries.find((e) => e.bookId === wind.id).date === yest);
  await click('nav .fab');
  ok('Log button lists the books, most recently logged first', !!sh().querySelector('.picks') && $$('#log .pick').map((p) => p.querySelector('b').textContent).join() === 'Wind,Klara <i>', $$('#log .pick').map((p) => p.textContent).join());
  await click($$('#log .pick')[1]);
  ok('choosing the second book opens its window', sh().querySelector('h2').textContent === 'Klara <i>' && !sh().querySelector('.picks'));
  await click('[data-act=sheet-close]');

  // build days: d3, d2 then yesterday open
  localStorage.setItem('reading-tracker', JSON.stringify({ ...store(), entries: [] })); await open('#/');
  for (const [d, p] of [[d3, 410], [d2, 420]]) {
    await openBook('Wind'); await setDay(d); type('page', p); await save();
  }
  ok('older dates saved', store().entries.filter((e) => e.bookId === wind.id).map((e) => e.page).join() === '410,420' && store().entries.every((e) => e.date !== yest));
  ok('yesterday open dot + nudge', !!$('.dots7 .open') && txt().includes('yesterday counts') && $('.ring b').textContent === '0%', txt());
  await click('.dots7 .open');
  ok('day bar asks which book first', !!sh().querySelector('.picks') && $$('#log .pick').length === 2);
  await click($$('#log .pick')[0]);
  ok('then opens with that day selected', pressed() === 'Yesterday' && sh().querySelector('h2').textContent === 'Wind');
  await click('[data-act=sheet-close]');
  const goal = L.dayProgress(store());
  ok('home streak', $('.streak b').textContent === String(L.currentStreak(goal, today).count) && L.currentStreak(goal, today).count === 2, $('.streak').textContent);

}
