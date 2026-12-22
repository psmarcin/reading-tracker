import { L, ok, tick, D, W, open, go, $, $$, click, today, v2 } from './helpers.js';

export default async function () {
  // --- shelf-v2: search, Year / Month, folded statuses ---
  {
    const mk = (id, title, author, extra = {}) => ({ id, title, author, totalPages: 300, createdOn: '2025-01-01', ...extra });
    const fin = (id, title, author, on, rating, extra = {}) => mk(id, title, author, { status: 'finished', finishedOn: on, rating, startedOn: on, ...extra });
    const blob = v2([
      fin('w1', 'Ostatnie życzenie', 'Andrzej Sapkowski', today.slice(0, 4) + '-03-10', 4, { series: { name: 'Wiedźmin', no: 1 } }),
      fin('w2', 'Miecz przeznaczenia', 'Andrzej Sapkowski', today.slice(0, 4) + '-11-05', 5, { series: { name: 'Wiedźmin', no: 2 } }),
      fin('o1', 'Solaris', 'Stanisław Lem', today.slice(0, 4) + '-12-20', 3),
      fin('o2', 'Dune', 'Frank Herbert', (Number(today.slice(0, 4)) - 1) + '-12-01', 5),
      mk('r1', 'Reading A', 'Ann Reader', { status: 'reading' }), mk('r2', 'Reading B', 'Bob Reader', { status: 'reading' }),
      mk('p1', 'Paused One', 'Pat Pause', { status: 'paused', pausedUntil: L.addDays(today, 5) }), mk('p2', 'Paused Two', 'Pia Pause', { status: 'paused', pausedUntil: null }),
      mk('d1', 'Dropped Łódź', 'Dan Drop', { status: 'dnf' }),
    ], []);
    localStorage.setItem('reading-tracker', JSON.stringify(blob));
    await open('#/shelf');
    const heads = () => $$('.grp h2.year').map((h) => h.textContent.split(' · ')[0]);
    const shown = () => $$('.sec a[data-q]:not([hidden]), .sec .plain:not([hidden])').map((a) => a.querySelector('.cap b, .info b').textContent);
    const field = () => $('#shelf-q');
    const q = async (v) => { const i = field(); i.focus(); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); await tick(); };
    const y = today.slice(0, 4), yp = String(Number(y) - 1);
    ok('shelf: summary counts finished this year only', $('.lead b').textContent === '3' && !$('.lead').textContent.includes('pages') && $('.lead').textContent.includes('average ★ 4'), $('.lead').textContent);
    ok('shelf: sections in order', $$('main h2.year, main summary').map((e) => e.textContent.split(' · ')[0]).join('|').startsWith('Currently Reading|Read|' + y + '|' + yp + '|Paused (2)|DNF (1)'), $$('main h2.year, main summary').map((e) => e.textContent).join('|'));
    ok('shelf: Currently Reading shows covers with percent, not in summary', $$('.sec')[0].querySelectorAll('a').length === 2 && $$('.sec')[0].textContent.includes('0%'));
    ok('shelf: books newest finish first under the year', $$('.grp')[0].querySelector('.cap b').textContent === 'Solaris' && shown().indexOf('Miecz przeznaczenia') < shown().indexOf('Ostatnie życzenie'));
    ok('shelf: title and author under covers', $$('.grp')[0].querySelector('.cap small').textContent === 'Stanisław Lem');
    await click($('.grp a[href="#/book/w1"]'));
    ok('shelf: cover opens the book page', W().location.hash === '#/book/w1');
    await go('#/shelf');
    ok('shelf: Paused and DNF folded with counts', $$('details.fold').length === 2 && $$('details.fold').every((d) => !d.open) && $$('details.fold summary').map((s) => s.textContent).join() === 'Paused (2),DNF (1)');
    await click($$('.seg button').find((b) => b.textContent === 'Month'));
    ok('shelf: Month groups December above November, then March', heads().join() === 'December ' + y + ',November ' + y + ',March ' + y + ',December ' + yp, heads().join());
    ok('shelf: Month pressed and remembered over a re-render', $$('.seg button')[1].getAttribute('aria-pressed') === 'true');
    await go('#/calendar'); await go('#/shelf');
    ok('shelf: Month kept while moving between screens', heads()[0].startsWith('December'));
    await click($$('.seg button').find((b) => b.textContent === 'Year'));
    ok('shelf: back to Year', heads().join() === y + ',' + yp);
    const f0 = field(); f0.focus();
    await q('sapkow');
    ok('shelf: search by author', shown().join() === 'Miecz przeznaczenia,Ostatnie życzenie' || shown().sort().join() === 'Miecz przeznaczenia,Ostatnie życzenie', shown().join());
    ok('shelf: search keeps the field and focus', field() === f0 && D().activeElement === f0);
    ok('shelf: sections with no match hide', $$('.sec').filter((s) => !s.hidden).length === 1 && $$('.grp').filter((g) => !g.hidden).length === 1);
    await q('zyczenie');
    ok('shelf: search ignores diacritics', shown().join() === 'Ostatnie życzenie', shown().join());
    await q('WIEDZMIN');
    ok('shelf: search by series, any case', shown().length === 2 && !shown().includes('Dune'), shown().join());
    await q('lodz');
    ok('shelf: ł matches l, and a match in DNF opens it', shown().join() === 'Dropped Łódź' && $$('details.fold').find((d) => d.textContent.includes('DNF')).open && $$('details.fold').find((d) => d.textContent.includes('Paused')).hidden);
    await q('nothing here');
    ok('shelf: no match says so', !$('.nomatch').hidden && !shown().length);
    await q('');
    ok('shelf: clearing shows everything and folds again', shown().length === 9 && $$('details.fold').every((d) => !d.open && !d.hidden) && $('.nomatch').hidden && $$('.sec').every((s) => !s.hidden));
    await q('sapkow'); await click($$('.seg button').find((b) => b.textContent === 'Month'));
    ok('shelf: search survives the Month switch', field().value === 'sapkow' && shown().length === 2);
  }
  // --- a DNF book says where it was stopped in its own unit ---
  {
    const dnf = (id, title, extra) => ({ id, title, author: 'Au', status: 'dnf', createdOn: '2025-01-01', ...extra });
    localStorage.setItem('reading-tracker', JSON.stringify(v2([dnf('a', 'Heard', { format: 'audio', totalPages: 600 }), dnf('p', 'Paper', { totalPages: 300 })],
      [{ bookId: 'a', date: today, page: 339 }, { bookId: 'p', date: today, page: 120 }])));
    await open('#/shelf');
    const line = (id) => $('.plain a[href="#/book/' + id + '"] small').textContent;
    ok('shelf: a DNF audiobook shows hours and minutes', line('a') === 'Au · stopped at 5 h 39 min of 10 h 00 min', line('a'));
    ok('shelf: a DNF paper book shows pages', line('p') === 'Au · stopped at p. 120 of 300', line('p'));
  }
}
