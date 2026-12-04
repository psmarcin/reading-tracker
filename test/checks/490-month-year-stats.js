import { L, ok, tick, D, open, $, $$, v2, click, today } from './helpers.js';

// --- month-year-stats: reading figures and the reading-vs-listening bar on the month and year pages, folded Past months ---
export default async function () {
  const cur = today.slice(0, 7), year = today.slice(0, 4);
  const bk = (id, extra = {}) => ({ id, title: 'Book ' + id, author: 'A. Writer', totalPages: 300, createdOn: L.addDays(today, -400), ...extra });
  const put = (books, entries, hash) => { localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries))); return open(hash); };
  const figs = () => $$('.statpanel .pfig > div').map((d) => d.querySelector('b').textContent + ' ' + d.querySelector('span').textContent);
  const books = [bk('p'), bk('q'), bk('a', { format: 'audio', totalPages: 600 }), bk('d', { status: 'finished', startedOn: cur + '-01', finishedOn: today })];
  // today: 20 pages in 20 min of one paper book, 8 pages of another, and 15 audio minutes
  const entries = [{ bookId: 'q', date: today, page: 8, minutes: null }, { bookId: 'p', date: today, page: 20, minutes: 20 }, { bookId: 'a', date: today, page: 15, minutes: 15 }];

  await put(books, entries, '#/month/' + cur);
  const h = $$('#app > *').map((e) => e.className + '|' + e.tagName);
  const at = (sel) => $$('#app > *').findIndex((e) => e.matches(sel));
  ok('month: stats panel sits before Past months and after the goal form or button', at('.statpanel') > at('.gform, button[data-act=goal-edit]') && (at('h2.caps') === -1 || at('.statpanel') < at('h2.caps')), h.join());
  ok('month: figures are pages read, min read, min listened', figs().join() === '28 pages read,20 min read,15 min listened', figs().join());
  const bar = $('.statpanel .split');
  ok('month: split bar has a reading and a listening part sized by days (1 and 1)', !!bar && $$('.split i').length === 2 && $('.split .r').style.flex.startsWith('1') && $('.split .a').style.flex.startsWith('1'), bar && bar.innerHTML);
  ok('month: split key names Reading and Listening', $('.splitkey').textContent.includes('Reading') && $('.splitkey').textContent.includes('Listening') && $('.splitkey').textContent.includes('15 min'), $('.splitkey').textContent);
  ok('month: bar has an accessible description', /Reading on 1 day, listening on 1 day/.test(bar.getAttribute('aria-label')), bar.getAttribute('aria-label'));
  ok('month: no sideways overflow at 390', D().documentElement.scrollWidth <= 390);

  // a month with nothing read shows zeros and an empty bar
  const old = L.addMonths(cur, -1);
  await open('#/month/' + old);
  ok('month: an earlier month without reading shows zero figures', figs().join() === '0 pages read,0 min read,0 min listened' && $$('.split i').length === 0, figs().join());

  // year page: panel after the yfig panel, before the month grids
  await open('#/year/' + year);
  const ya = (sel) => $$('#app > *').findIndex((e) => e.matches(sel));
  ok('year: stats panel sits after the books-finished panel and before the month covers', ya('.yfig') < ya('.statpanel') && (ya('.ymonth') === -1 || ya('.statpanel') < ya('.ymonth')));
  ok('year: figures cover the year', figs().join() === '28 pages read,20 min read,15 min listened', figs().join());
  await open('#/year/' + (Number(year) - 1));
  ok('year: another year shows zeros', figs().join() === '0 pages read,0 min read,0 min listened', figs().join());

  // Past months: 6 most recent earlier months open, the rest folded
  const many = Array.from({ length: 9 }, (_, i) => bk('m' + i, { status: 'finished', startedOn: L.addMonths(cur, -(i + 1)) + '-01', finishedOn: L.addMonths(cur, -(i + 1)) + '-05' }));
  await put(many, [], '#/month/' + cur);
  const shown = $$('.prow').filter((r) => !r.closest('details')), folded = $$('details.pastmore .prow');
  ok('past months: six newest are listed', shown.length === 6 && shown[0].dataset.ym === L.addMonths(cur, -1), shown.length + ' ' + (shown[0] && shown[0].dataset.ym));
  ok('past months: the rest sit in a closed details named Earlier months (3)', folded.length === 3 && !$('details.pastmore').open && $('details.pastmore summary').textContent.trim() === 'Earlier months (3)', $('details.pastmore') && $('details.pastmore summary').textContent);
  await click('details.pastmore summary');
  ok('past months: opening the fold shows the older rows and they open that month', $('details.pastmore').open && $$('details.pastmore .prow').every((r) => r.offsetParent !== null));
  // relative to the month being viewed
  await open('#/month/' + L.addMonths(cur, -4));
  ok('past months: counted from the viewed month (4 earlier rows, no fold)', $$('.prow').length === 5 && !$('details.pastmore'), String($$('.prow').length));
  await put(many.slice(0, 5), [], '#/month/' + cur);
  ok('past months: six or fewer have no fold', !$('details.pastmore') && $$('.prow').length === 5);
}
