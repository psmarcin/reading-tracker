import { L, ok, tick, D, W, open, $, $$, v2, click, today } from './helpers.js';

// --- years-and-summary: Books lead (count and average), Yearly page year stepper, percent never 100 below the goal ---
export default async function () {
  const year = today.slice(0, 4), y1 = String(Number(year) - 1), y2 = String(Number(year) - 2);
  const bk = (id, extra = {}) => ({ id, title: 'Book ' + id, author: 'A. Writer', totalPages: 300, createdOn: L.addDays(today, -900), ...extra });
  const put = (books, entries, hash, settings) => { const d = v2(books, entries); if (settings) d.settings = { ...d.settings, ...settings }; localStorage.setItem('reading-tracker', JSON.stringify(d)); return open(hash); };
  const fin = (id, on, rating, extra = {}) => bk(id, { status: 'finished', startedOn: on, finishedOn: on, rating, ...extra });
  const figs = () => $$('.statpanel .pfig > div').map((d) => d.querySelector('b').textContent + ' ' + d.querySelector('span').textContent);

  // Books lead: count and average to two decimals, nothing else, on one tidy block at 390
  await put([fin('a', year + '-01-10', 4), fin('b', year + '-01-11', 4), fin('c', year + '-01-12', 4.5, { format: 'audio', totalPages: 600 }), fin('o', y1 + '-01-12', 1)], [], '#/shelf');
  const lead = $('.lead').textContent.replace(/\s+/g, ' ').trim();
  ok('shelf lead: count and average with two decimals', $('.lead b').textContent === '3' && lead.startsWith('3books this year') && lead.endsWith('average ★ 4.17') && !!$('.lead br'), lead);
  ok('shelf lead: no pages or listened time', !/pages|listened/.test(lead), lead);
  ok('shelf lead: two lines at most, no sideways overflow at 390', $('.lead span').getBoundingClientRect().height < 2.5 * parseFloat(W().getComputedStyle($('.lead span')).lineHeight) && D().documentElement.scrollWidth <= 390, String($('.lead span').getBoundingClientRect().height));
  await put([fin('a', year + '-01-10', null)], [], '#/shelf');
  ok('shelf lead: no average without ratings', $('.lead').textContent.trim() === '1book this year' && !$('.lead br'), $('.lead').textContent);
  await put([fin('a', year + '-01-10', 4), fin('b', year + '-01-11', 4.25)], [], '#/goals');
  ok('goals tab: year line shows the same average, two decimals', $('.yline').textContent.includes('average rating 4.13'), $('.yline').textContent);

  // Yearly page: a quiet year stepper, previous stops at the first year with data
  const books = [fin('a', year + '-02-01', 4), fin('b', y1 + '-03-01', 5), fin('c', y1 + '-04-01', 3), bk('r')];
  const entries = [{ bookId: 'a', date: year + '-02-01', page: 300 }, { bookId: 'b', date: y1 + '-03-01', page: 300 }, { bookId: 'r', date: y2 + '-06-01', page: 40 }];
  await put(books, entries, '#/year/' + year, { bookGoals: { month: null, year: 12 } });
  const step = (n) => $('[data-act=year-step][data-step="' + n + '"]');
  ok('year: stepper shows the year, next disabled at the current year, previous enabled', $('.mstep b').textContent === year && step(1).disabled && !step(-1).disabled, $('.mstep').textContent);
  ok('year: current year keeps its goal and Edit goal', !!$('[data-act=goal-edit]') && $('.yfig').textContent.includes('of 12'));
  const before = W().history.length;
  await click(step(-1));
  await tick(200);
  ok('year: previous opens the year before', W().location.hash === '#/year/' + y1 && $('.mstep b').textContent === y1, W().location.hash);
  ok('year: stepping replaces history (Back leaves in one step)', W().history.length === before, before + ' ' + W().history.length);
  ok('year: an earlier year shows its books, no goal and no Edit goal', $('.yfig .bigfig b').textContent === '2' && !$('[data-act=goal-edit]') && !$('.yfig').textContent.includes('of 12'), $('.yfig').textContent);
  ok('year: stats panel follows the year', figs()[0] === '300 pages read', figs().join());
  ok('year: both steppers enabled in between', !step(1).disabled && !step(-1).disabled);
  await click(step(-1));
  await tick(200);
  ok('year: first year with an entry is reachable, previous disabled there', W().location.hash === '#/year/' + y2 && step(-1).disabled && !step(1).disabled && $('.empty').textContent.includes('Nothing finished'), W().location.hash);
  ok('year: no sideways overflow at 390', D().documentElement.scrollWidth <= 390);
  await click(step(1));
  await tick(200);
  await click(step(1));
  await tick(200);
  ok('year: next walks back to the current year', W().location.hash === '#/year/' + year && step(1).disabled, W().location.hash);
  await put([], [], '#/year/' + year);
  ok('year: with no data both steppers are disabled', step(-1).disabled && step(1).disabled);

  // the twelve month panels add up to the year panel
  const e2 = [{ bookId: 'r', date: y1 + '-01-31', page: 10, minutes: 5 }, { bookId: 'r', date: y1 + '-02-01', page: 25, minutes: 9 }, { bookId: 'x', date: y1 + '-12-31', page: 30, minutes: 20 }];
  const d2 = v2([bk('r'), bk('x', { format: 'audio', totalPages: 90 })], e2);
  const sum = { pages: 0, mins: 0, audio: 0 };
  for (let m = 1; m <= 12; m++) { const s = L.periodStats(d2, 'month', y1 + '-' + String(m).padStart(2, '0') + '-01'); for (const k in sum) sum[k] += s[k]; }
  const ys = L.periodStats(d2, 'year', y1 + '-06-01');
  ok('stats: month panels sum to the year panel', sum.pages === ys.pages && sum.mins === ys.mins && sum.audio === ys.audio && ys.pages === 25 && ys.audio === 20, JSON.stringify([sum, ys]));

  // 99.6% of a goal never reads 100%, on Today, Goals and the book
  await put([bk('big', { totalPages: 1000 })], [{ bookId: 'big', date: today, page: 996 }], '#/', { goals: [{ from: null, pages: 1000, minutes: 1000 }] });
  ok('today: ring reads 99% below the goal', $('.ring b').textContent === '99%' && $('.ring').getAttribute('aria-label').startsWith('99%'), $('.ring b').textContent);
  ok('today: book percent reads 99% until the last page', $('.pct').textContent === '99%', $('.pct').textContent);
  await open('#/goals');
  ok('goals: daily card reads 99%', $('.gline').textContent.startsWith('99%'), $('.gline').textContent);
}
