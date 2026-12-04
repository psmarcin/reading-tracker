import { L, ok, D, open, store, $, $$, click, today, yest, d2, v2, openBook, setDay, sh, type, until } from './helpers.js';

export default async function () {
  // --- today-and-deadlines: streak line, stable daily need, row status lines, goal links, log window ---
  const bg = (id, title, extra = {}) => ({ id, title, totalPages: 300, createdOn: L.addDays(today, -40), ...extra });
  const put = (books, entries, settings) => { const d = v2(books, entries); if (settings) d.settings = { ...d.settings, ...settings }; localStorage.setItem('reading-tracker', JSON.stringify(d)); return open('#/'); };
  const run = (id, n, endsOn, per = 10, from = 0) => Array.from({ length: n }, (_, i) => ({ bookId: id, date: L.addDays(endsOn, i - n + 1), page: from + per * (i + 1) }));
  const line = () => $('.sline .need-now').textContent;
  const short = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const row = (name) => $$('.reading .row').find((c) => c.querySelector('.title').textContent.includes(name));
  const status = (name) => row(name)?.querySelector('.status')?.textContent.replace(/\s+/g, ' ').trim();

  // hero: streak line in each state
  await put([bg('a', 'Run')], run('a', 3, yest));
  ok('hero: run to yesterday, nothing today: the whole goal keeps it', line() === '10 pages keeps your streak' && $('.streak b').textContent === '3' && $('.slab').textContent.includes('Reading streak · best 3'), line());
  await put([bg('a', 'Run')], [...run('a', 3, yest), { bookId: 'a', date: today, page: 37 }]);
  ok('hero: 7 of 10 pages today: 3 pages left, rounded up', line() === '3 pages keeps your streak', line());
  await put([bg('a', 'Run')], [...run('a', 3, yest), { bookId: 'a', date: today, page: 40 }]);
  ok('hero: goal met says so, ring full', line() === "Today's goal is done" && $('.ring b').textContent === '100%', line());
  await put([bg('a', 'Run')], run('a', 3, d2));
  ok('hero: run ending the day before yesterday: makes today count, nudge kept', line() === '10 pages makes today count' && $('.slab').textContent.includes('yesterday counts'), line());
  await put([bg('a', 'Run')], []);
  ok('hero: no streak: starts a streak', line() === '10 pages starts a streak' && $('.streak b').textContent === '0', line());
  await put([bg('u', 'Listen', { format: 'audio', totalPages: 600 })], [...run('u', 3, yest, 10), { bookId: 'u', date: today, page: 37 }]);
  ok('hero: audiobooks only: minutes', line() === '3 min keeps your streak', line());
  await put([bg('a', 'Paper'), bg('u', 'Listen', { format: 'audio', totalPages: 600 })], run('a', 3, yest));
  ok('hero: mixed formats: both', line() === '10 pages or 10 min keeps your streak', line());
  ok('hero: top links to the Calendar', $('a.gtop').getAttribute('href') === '#/calendar' && $$('.dots7 .dot').length === 7);

  // the daily need stays put while the reader logs today
  const ahead = L.addDays(today, 9);
  await put([bg('t', 'Targeted', { target: ahead })], [{ bookId: 't', date: yest, page: 120 }]);
  ok('row: deadline book starts the day at 0 / 18', status('Targeted') === 'Today 0 / 18 pages · by ' + short(ahead), status('Targeted'));
  await put([bg('t', 'Targeted', { target: ahead })], [{ bookId: 't', date: yest, page: 120 }, { bookId: 't', date: today, page: 130 }]);
  ok('row: logging 10 keeps the need at 18', status('Targeted') === 'Today 10 / 18 pages · by ' + short(ahead) && !row('Targeted').querySelector('.st.done'), status('Targeted'));
  await put([bg('t', 'Targeted', { target: ahead })], [{ bookId: 't', date: yest, page: 120 }, { bookId: 't', date: today, page: 138 }]);
  ok('row: reaching the need marks it done with a check', row('Targeted').querySelector('.st.done') && status('Targeted').includes('Today 18 / 18 pages ✓'), status('Targeted'));
  await put([bg('t', 'Targeted', { target: ahead })], [{ bookId: 't', date: yest, page: 120 }, { bookId: 't', date: today, page: 200 }]);
  ok('row: more than needed is still done', row('Targeted').querySelector('.st.done') && status('Targeted').includes('Today 80 / 18'), status('Targeted'));
  // other statuses
  await put([bg('p', 'Late', { target: L.addDays(today, -1) }), bg('l', 'Logged'), bg('q', 'Quiet')], [{ bookId: 'l', date: today, page: 5 }]);
  ok('row: target passed', status('Late') === 'Target passed' && !row('Late').querySelector('.st.done'), status('Late'));
  ok('row: no target, logged today: check', status('Logged') === '✓ logged today' && row('Logged').querySelector('.st.done'), status('Logged'));
  ok('row: no target, nothing today: no status line', !row('Quiet').querySelector('.status'));
  ok('row: deadline need is not touched by the Quiet book', $$('.reading .row').length === 3);

  // goal rows are links, hidden when off, "Goal reached" on a reached year
  await put([bg('a', 'Reading')], []);
  ok('goal rows: hidden when both are off', !$('.bgoals'));
  const fin = (id) => bg(id, 'Done ' + id, { status: 'finished', finishedOn: today });
  await put([bg('a', 'Reading'), fin('f1'), fin('f2')], [], { bookGoals: { month: 3, year: 2 } });
  const links = $$('.bgoals a.bgrow');
  ok('goal rows: links to the month and year pages, a full-size tap target', links.length === 2 && links[0].getAttribute('href') === '#/month/' + today.slice(0, 7) && links[1].getAttribute('href') === '#/year/' + today.slice(0, 4) && links.every((a) => a.getBoundingClientRect().height >= 44), links.map((a) => a.getAttribute('href')).join());
  ok('goal rows: reached year says Goal reached, month does not', links[1].textContent.includes('Goal reached') && !links[0].textContent.includes('Goal reached'), $('.bgoals').textContent);
  await put([bg('a', 'Reading')], [], { bookGoals: { month: null, year: 5 } });
  ok('goal rows: only the one that is on, no Goal reached below the goal', $$('.bgoals a.bgrow').length === 1 && !$('.bgoals').textContent.includes('Goal reached'));
  await click($('.bgoals a.bgrow'));
  ok('goal rows: tap opens the year page', D().defaultView.location.hash === '#/year/' + today.slice(0, 4), D().defaultView.location.hash);

  // layout at the phone width
  await put([bg('a', 'A very long title that would widen the screen if it could, and keeps going on', { target: ahead }), bg('b', 'Second')], [{ bookId: 'a', date: yest, page: 120 }, { bookId: 'b', date: today, page: 4 }], { bookGoals: { month: 3, year: 24 } });
  ok('layout: no sideways overflow on Today', D().documentElement.scrollWidth <= 390 && $('.reading').scrollWidth <= $('.reading').clientWidth + 1, D().documentElement.scrollWidth);
  ok('empty state keeps the hero', !!$('.goal'));
  await put([], []);
  ok('empty state: welcome and hero, no list', !!$('.goal') && !!$('.welcome') && !$('.reading'));

  // log window: Finished below Save, the book's today line
  await put([bg('t', 'Targeted', { target: ahead }), bg('n', 'Plain')], [{ bookId: 't', date: yest, page: 120 }]);
  await openBook('Targeted'); await setDay(today);
  const tl = () => sh().querySelector('#todayline');
  ok('log window: deadline book shows the today line under Minutes', !tl().hidden && tl().textContent === 'Today 0 / 18 pages to stay on track for ' + short(ahead) && !!(sh().querySelector('[name=minutes]').compareDocumentPosition(tl()) & 4), tl().textContent);
  type('page', 135);
  ok('log window: the line follows the typed position', tl().textContent.startsWith('Today 15 / 18 pages'), tl().textContent);
  ok('log window: Save above Finished, both in the sticky block', getComputedStyle(sh().querySelector('.actions')).position === 'sticky' && sh().querySelector('.actions').firstElementChild.classList.contains('save'));
  await click('[data-act=sheet-close]');
  await openBook('Plain'); await setDay(today);
  ok('log window: no line without a target', tl().hidden);
  await click('[data-act=sheet-close]');
  ok('layout: log window fits 390px', await until(() => !sh().open) && D().documentElement.scrollWidth <= 390);
}
