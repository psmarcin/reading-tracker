import { L, ok, tick, W, store, $, sh, rc, toast, click, today, yest, d2, d3, type, calc, msg, openBook, setDay, pressed, save, seed } from './helpers.js';

export default async function () {
  // --- log window details ---
  // one book in progress: no list
  await seed([{ id: 'p', title: 'Pace', totalPages: 662, createdOn: L.addDays(today, -9) }],
    [{ bookId: 'p', date: d3, page: 100, minutes: 40 }, { bookId: 'p', date: d2, page: 120, minutes: 30 }, { bookId: 'p', date: yest, page: 140, minutes: 30 }]);
  await click('nav .fab');
  ok('one book in progress: Log opens its window, no list', sh().open && !sh().querySelector('.picks') && sh().querySelector('h2').textContent === 'Pace');
  await setDay(today);
  type('page', 160);
  ok('pace prefill', sh().querySelector('[name=minutes]').value === '30' && calc().includes('+20 pages'), sh().querySelector('[name=minutes]').value);
  type('minutes', 45); type('page', 170);
  ok('a typed value is never overwritten', sh().querySelector('[name=minutes]').value === '45');
  type('minutes', ''); type('page', 180);
  ok('clearing the minutes lets the pace prefill again', sh().querySelector('[name=minutes]').value === '60');
  type('page', 650); await click('[data-act=short][data-n="25"]');
  ok('shortcut clamps in the window', sh().querySelector('[name=page]').value === '662');
  await click('[data-act=sheet-close]');

  // no pace yet; goal of the selected day
  await seed([{ id: 'n', title: 'Plain', totalPages: 300, createdOn: L.addDays(today, -9) }, { id: 'o', title: 'Other', totalPages: 300, createdOn: L.addDays(today, -8) }], [{ bookId: 'n', date: d3, page: 100 }],
    { goals: [{ from: null, pages: 10, minutes: 10 }, { from: today, pages: 20, minutes: 20 }], shortcuts: { book: [5, 50], audio: [15, 30] } });
  await openBook('Plain'); await setDay(yest);
  ok('shortcuts follow the settings', sh().querySelector('.shorts').textContent.replace(/\s+/g, '') === '+5+50');
  type('page', 114);
  ok('no pace: minutes empty', sh().querySelector('[name=minutes]').value === '');
  ok('share of the selected day goal (yesterday: 10 pages)', calc().includes('140%'), calc());
  await setDay(today);
  ok('share follows the day (today: 20 pages)', calc().includes('70%'), calc());
  await setDay(d2); await setDay('1999-01-01');
  ok('Other date chip shows the picked day', pressed() === undefined && sh().querySelector('.dates .other.on'));
  await setDay(d2);
  type('page', 99); await save();
  ok('before the page already reached is refused', sh().open && msg().includes('between 100') , msg());
  await click('[data-act=sheet-close]');

  // audiobooks: position in hours and minutes
  await seed([{ id: 'a', title: 'Long', format: 'audio', totalPages: 970, createdOn: L.addDays(today, -9) }, { id: 'b', title: 'Short', format: 'audio', totalPages: 600, createdOn: L.addDays(today, -8) }],
    [{ bookId: 'a', date: d2, page: 312 }, { bookId: 'b', date: d2, page: 120 }]);
  await openBook('Long'); await setDay(yest);
  ok('audiobook: position in hours and minutes, no page field', !!sh().querySelector('[name=h]') && !!sh().querySelector('[name=m]') && !sh().querySelector('[name=page]') && sh().textContent.includes('Current position'));
  ok('audiobook shortcuts in minutes', sh().querySelector('.shorts').textContent.replace(/\s+/g, '') === '+15min+30min');
  await click('[data-act=short][data-n="30"]');
  ok('audiobook shortcut adds to the current position', sh().querySelector('[name=h]').value === '5' && sh().querySelector('[name=m]').value === '42' && sh().querySelector('[name=minutes]').value === '30');
  type('h', 16); type('m', 30); await save();
  ok('audiobook beyond the end refused', sh().open && msg().includes('16 h 10 min') && store().entries.length === 2, msg());
  type('h', 5); type('m', 37);
  ok('audiobook minutes prefill with the change', sh().querySelector('[name=minutes]').value === '25' && calc().includes('+25 min'), calc());
  type('minutes', 20); await save();
  ok('audiobook saved as minutes with time spent', !sh().open && JSON.stringify(store().entries.find((e) => e.bookId === 'a' && e.date === yest)) === JSON.stringify({ bookId: 'a', date: yest, page: 337, minutes: 20 }), JSON.stringify(store().entries));
  ok('audiobook toast in minutes', toast().textContent.includes('+25 min'), toast().textContent);
  await openBook('Short'); await setDay(yest);
  ok('audiobook placeholder shows where it stands', sh().querySelector('[name=h]').placeholder === '2' && sh().querySelector('[name=m]').placeholder === '00');
  type('h', 2); type('m', 25);
  ok('audiobook prefill 2 h 00 to 2 h 25', sh().querySelector('[name=minutes]').value === '25');
  await click('[data-act=sheet-close]');

  // the same book on the same day again
  await seed([{ id: 's', title: 'Same', totalPages: 662, createdOn: L.addDays(today, -9) }], [{ bookId: 's', date: today, page: 120, minutes: 15 }]);
  await click('nav .fab'); await setDay(today);
  ok('same day: existing entry shown with the rule', sh().querySelector('.logged')?.textContent.includes('Logged today: page 120 · 15 min') && sh().querySelector('.logged').textContent.includes('replaces the page and adds the minutes'), sh().querySelector('.logged')?.textContent);
  await setDay(yest);
  ok('no notice on a day without an entry', !sh().querySelector('.logged'));
  await setDay(today); type('page', 140); type('minutes', 20); await save();
  ok('same day: one entry, latest page, minutes added', JSON.stringify(store().entries) === JSON.stringify([{ bookId: 's', date: today, page: 140, minutes: 35 }]), JSON.stringify(store().entries));

  // Finished from the window
  const fin = () => seed([{ id: 'f', title: 'Fin', totalPages: 662, createdOn: L.addDays(today, -9) }, { id: 'g', title: 'Gee', totalPages: 300, createdOn: L.addDays(today, -8) }], [{ bookId: 'f', date: d2, page: 600 }]);
  await fin(); await openBook('Fin'); await setDay(yest); type('page', 650); type('minutes', 20);
  await click('[data-act=log-finish]');
  ok('Finished saves the typed entry and opens the recap', !sh().open && rc().open && store().entries.some((e) => e.bookId === 'f' && e.date === yest && e.page === 650 && e.minutes === 20) && store().books[0].status === 'reading');
  await click('[data-act=recap-next]'); await click('[data-act=recap-next]');
  ok('recap finish date is the selected day, last button Done', $('#recap-date').value === yest && $('[data-act=recap-done]').textContent === 'Done');
  await click('[data-act=recap-done]');
  ok('Done finishes with that date', store().books[0].status === 'finished' && store().books[0].finishedOn === yest && !rc().open);
  await fin(); await openBook('Fin'); await setDay(d2);
  await click('[data-act=log-finish]');
  ok('Finished with nothing typed saves nothing', rc().open && store().entries.length === 1);
  await click('[data-act=recap-cancel]');
  await openBook('Fin'); type('page', 700); await click('[data-act=log-finish]');
  ok('Finished with an invalid page blocks', sh().open && !rc().open && msg().includes('between'), msg());
  await click('[data-act=sheet-close]');
  await openBook('Fin'); await setDay(yest); type('page', 662); await save();
  ok('saving the last page still opens the recap', rc().open && store().books[0].status === 'reading'); await click('[data-act=recap-cancel]');

  // the page behind the window stays still
  await seed(Array.from({ length: 12 }, (_, i) => ({ id: 'k' + i, title: 'Book ' + i, totalPages: 300, createdOn: L.addDays(today, -i - 1) })), []);
  const doc = () => W().document.documentElement, barsTop = () => $('.goal').getBoundingClientRect().top;
  $('#app').style.paddingBottom = '1400px'; // the home screen is short now: make room to scroll
  W().scrollTo(0, 150); await tick();
  const y0 = W().scrollY, top0 = barsTop();
  ok('home is scrollable for the check', y0 > 0, String(y0));
  await openBook('Book 10');
  ok('page scroll locked while open', doc().classList.contains('locked') && W().getComputedStyle(doc()).overflow === 'hidden' && W().scrollY === y0, W().scrollY + '');
  type('page', 12); await tick();
  ok('typing does not move the page', W().scrollY === y0 && barsTop() === top0, W().scrollY + ' ' + barsTop());
  sh().style.setProperty('--kb', '300px');
  ok('keyboard lift moves the sheet up', W().getComputedStyle(sh()).marginBottom === '300px', W().getComputedStyle(sh()).marginBottom);
  await click('[data-act=sheet-close]');
  ok('closing restores scroll and layout', !doc().classList.contains('locked') && W().scrollY === y0 && barsTop() === top0 && sh().style.getPropertyValue('--kb') === '', W().scrollY + ' ' + barsTop());
  W().scrollTo(0, 0); await tick();
  await click('nav .fab'); await click('#log .pick'); type('page', 5); await click('[data-act=sheet-close]');
  ok('from the top: unchanged', W().scrollY === 0);

}
