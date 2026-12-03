import { L, ok, open, txt, $, $$, click, today, v2 } from './helpers.js';

export default async function () {
  // --- month-calendar: goal days of a month, tap a day to open it ---
  {
    const pmo = L.addMonths(today.slice(0, 7), -1), dd = (n) => pmo + '-' + String(n).padStart(2, '0');
    const bk = (id, title, author) => ({ id, title, author, genre: 'Fantasy', totalPages: 400, createdOn: L.addDays(today, -90) });
    localStorage.setItem('reading-tracker', JSON.stringify(v2([bk('ca', 'Cal Alpha', 'Ann'), bk('cb', 'Cal Beta', 'Bob')], [
      { bookId: 'ca', date: dd(3), page: 12, minutes: null }, { bookId: 'ca', date: dd(5), page: 17, minutes: null },
      { bookId: 'ca', date: dd(14), page: 20, minutes: null }, { bookId: 'cb', date: dd(14), page: 3, minutes: null },
    ])));
    await open('#/stats');
    ok('calendar: none in Week', !$('.mcal'));
    await click($$('.pseg button').find((b) => b.textContent === 'Month'));
    const cells = () => $$('.mcalgrid > *'), cell = (d) => $('.mcalgrid [data-date="' + d + '"]');
    const thisMonth = today.slice(0, 7), nd = L.diffDays(thisMonth + '-01', L.periodRange('month', today).to) + 1;
    ok('calendar: current month, padding then one cell per day, 7 columns', !!$('.mcal') && $$('.mcalhead span').length === 7 && cells().length % 7 === 0 && cells().filter((c) => c.classList.contains('mday')).length === nd && cells().findIndex((c) => c.classList.contains('mday')) === L.weekdayIndex(thisMonth + '-01'));
    ok('calendar: today marked and tappable, later days faded and not tappable', $('.mday.today').getAttribute('aria-label').endsWith(', today') && $('.mday.today').tagName === 'BUTTON' && $$('.mday.future').every((c) => c.tagName === 'SPAN'));
    ok('calendar: weekday header starts on Monday', $('.mcalhead').textContent === 'MTWTFSS');
    await click('[data-act=period-step][data-step="-1"]');
    ok('calendar: previous month cell states', cell(dd(3)).classList.contains('met') && cell(dd(5)).classList.contains('some') && cell(dd(4)).classList.contains('none') && !$$('.mday.future').length && !$('.mday.today'), cells().map((c) => c.className).join());
    ok('calendar: aria labels say date and state', cell(dd(3)).getAttribute('aria-label') === new Date(dd(3) + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + ', goal met' && cell(dd(5)).getAttribute('aria-label').endsWith(', some reading') && cell(dd(4)).getAttribute('aria-label').endsWith(', no reading'));
    ok('calendar: first of month sits under its weekday', cells().findIndex((c) => c.dataset.date === dd(1)) === L.weekdayIndex(dd(1)));
    await click(cell(dd(14)));
    ok('calendar: tap opens Day view with both entries', $('.pseg [aria-pressed=true]').textContent === 'Day' && !$('.mcal') && $$('#dayentries > div').length === 2 && $('#dayentries').textContent.includes('Cal Alpha') && $('#dayentries').textContent.includes('Cal Beta'), txt());
    await click($$('.pseg button').find((b) => b.textContent === 'Month'));
    ok('calendar: Month again shows that day\'s month', $('.month b').textContent === new Date(dd(14) + 'T12:00:00').toLocaleDateString('en-GB', { month: 'long' }) && !!cell(dd(14)));
    await click($$('.pseg button').find((b) => b.textContent === 'Year'));
    ok('calendar: none in Year', !$('.mcal'));
    await click($$('.pseg button').find((b) => b.textContent === 'Day'));
    ok('calendar: none in Day without a tap too', !$('.mcal'));
  }
}
