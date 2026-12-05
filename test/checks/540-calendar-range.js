import { L, ok, tick, W, D, open, v2, click, $ } from './helpers.js';

// --- calendar-range: in Goal view a run of met days is a band with a filled circle at each end ---
export default async function () {
  const t = L.localDate(new Date()), prev = L.addDays(t.slice(0, 8) + '01', -1).slice(0, 7);
  let s = prev + '-01'; while (L.weekdayIndex(s) !== 6) s = L.addDays(s, 1); // first Sunday of last month
  const d = (n) => L.addDays(s, n);
  // met: Sunday + Monday (over the week edge), Wednesday..Friday, the next Monday alone; some reading on the Wednesday after
  const days = [[0, 15], [1, 15], [3, 15], [4, 15], [5, 15], [8, 15], [10, 4]];
  let page = 0;
  const entries = days.map(([n, read]) => ({ bookId: 'a', date: d(n), page: (page += read) }));
  localStorage.setItem('reading-tracker', JSON.stringify(v2([{ id: 'a', title: 'Range book', author: 'A', totalPages: 900, createdOn: L.addDays(s, -5) }], entries)));
  await open('#/calendar');
  await click('[data-act=cal-step][data-step="-1"]');
  const cls = (n) => $('.mcalgrid [data-date="' + d(n) + '"]')?.className || '';
  const has = (n, ...c) => c.every((x) => cls(n).split(' ').includes(x)), not = (n, ...c) => c.every((x) => !cls(n).split(' ').includes(x));
  ok('calendar-range: Goal view grid draws runs', !!$('.mcalgrid.rng'));
  ok('calendar-range: a run over the week edge continues from Sunday to Monday', has(0, 'met', 'wr', 'end') && has(1, 'met', 'wl', 'end'), cls(0) + ' / ' + cls(1));
  ok('calendar-range: a three-day run has circles at both ends and a band in the middle', has(3, 'end', 'rr') && not(3, 'rl') && has(4, 'rl', 'rr') && not(4, 'end') && has(5, 'rl', 'end') && not(5, 'rr'), [3, 4, 5].map(cls).join(' / '));
  ok('calendar-range: a lone met day is just a circle', has(8, 'met', 'end') && not(8, 'rl', 'rr', 'wl', 'wr'), cls(8));
  ok('calendar-range: some reading stays outlined, outside any run', has(10, 'some') && not(10, 'end', 'rl', 'rr'), cls(10));
  const cs = (n, pseudo) => W().getComputedStyle($('.mcalgrid [data-date="' + d(n) + '"]' + (pseudo ? '' : ' b')), pseudo || null);
  const accent = W().getComputedStyle(D().documentElement).getPropertyValue('--accent').trim();
  ok('calendar-range: run ends are filled circles', cs(3).backgroundColor !== 'rgba(0, 0, 0, 0)' && cs(3).borderRadius === '50%', cs(3).backgroundColor + ' ' + accent);
  ok('calendar-range: the middle of a run sits on the band, not a circle', cs(4).backgroundColor === 'rgba(0, 0, 0, 0)' && cs(4, '::before').content !== 'none', cs(4).backgroundColor + ' ' + cs(4, '::before').content);
  ok('calendar-range: band numbers use the darker band ink in light mode', W().getComputedStyle($('.mcalgrid [data-date="' + d(4) + '"]')).color === 'rgb(154, 52, 18)', W().getComputedStyle($('.mcalgrid [data-date="' + d(4) + '"]')).color);
  await click('[data-act=cal-mode][data-mode=books]');
  ok('calendar-range: Books view has no runs', !$('.mcalgrid.rng') && !$('.mday.end'));
  await click('[data-act=cal-mode][data-mode=goal]');
  await tick();
}
