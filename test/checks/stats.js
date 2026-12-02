import { L, ok, open, txt, go, store, $, $$, click, today, v2 } from './helpers.js';

export default async function () {
  // --- statistics-v2: period switch, figures, chart, split, top lists ---
  {
    const ws = L.weekStart(today), lw = L.addDays(ws, -3), yr = today.slice(0, 4), nDays = L.diffDays(ws, today) + 1;
    const bk = (id, title, author, genre, o = {}) => ({ id, title, author, genre, totalPages: 400, createdOn: L.addDays(today, -90), ...o });
    localStorage.setItem('reading-tracker', JSON.stringify(v2([
      bk('sp', 'Alpha', 'Ann', 'Fantasy'),
      bk('sw', 'Wave', 'Cy', '', { format: 'audio', totalPages: 600 }),
      bk('su', 'Beta', 'Bob', 'Crime', { format: 'audio', totalPages: 600, status: 'finished', finishedOn: lw }),
      bk('sf', 'Gamma', 'Ann', 'Fantasy', { status: 'finished', finishedOn: lw }),
      bk('sg', 'Delta', 'Ann', 'Fantasy', { status: 'finished', finishedOn: yr + '-01-01' }),
    ], [
      { bookId: 'sp', date: lw, page: 40, minutes: 30 }, { bookId: 'sp', date: today, page: 70, minutes: 40 },
      { bookId: 'su', date: lw, page: 25, minutes: 20 }, { bookId: 'sf', date: lw, page: 50 },
      { bookId: 'sw', date: today, page: 20, minutes: 20 },
    ])));
    await open('#/stats');
    const kind = (k) => click($$('.pseg button').find((b) => b.textContent === k));
    const step = (n) => click('[data-act=period-step][data-step="' + n + '"]');
    const title = () => $('.month b').textContent, figs = () => $$('.pfig > div').map((d) => d.querySelector('b').textContent + ' ' + d.querySelector('span').textContent).join(' | ');
    const monthName = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { month: 'long' });
    ok('period: Week is the default', $('.pseg [aria-pressed=true]').textContent === 'Week' && $$('.pseg button').map((b) => b.textContent).join() === 'Day,Week,Month,Year' && title() === 'This week');
    ok('period: week figures', figs() === '30 pages read | 20 min listened | 60 min spent | 1 of ' + nDays + ' days goal met', figs());
    ok('period: only days so far counted', nDays >= 1 && nDays <= 7 && figs().includes(' of ' + nDays + ' days goal met'));
    ok('period: week bars, two series, today highlighted', $$('.pchart.pages .pbars i').length === 7 && $$('.pchart.audio .pbars i').length === 7 && $$('.pchart.pages .pbars i')[L.weekdayIndex(today)].classList.contains('now') && $('.pchart.pages .paxis').textContent === 'MTWTFSS');
    ok('split: reading and listening shown side by side', txt().includes('Reading30 pages · 1 of ' + nDays) && txt().includes('Listening20 min · 1 of ' + nDays) && $$('.split i').length === 2);
    ok('period: no top lists in Week', !txt().includes('Top genres'));
    ok('period: next disabled now, previous enabled', $('[data-act=period-step][data-step="1"]').disabled && !$('[data-act=period-step][data-step="-1"]').disabled);
    await step(-1);
    ok('period: previous week', title() === 'Last week' && !$('[data-act=period-step][data-step="1"]').disabled && $('[data-act=period-step][data-step="-1"]').disabled, title());
    ok('period: last week figures and finished covers', figs() === '90 pages read | 20 min listened | 50 min spent | 1 of 7 days goal met' && $$('.statfin .covers a').length === 2 && $('.statfin b').textContent === '2' && $('.statfin a').getAttribute('href') === '#/book/su', figs());
    await kind('Month');
    ok('period: switching keeps the place (month of last week\'s last day)', title() === monthName(L.addDays(ws, -1)) && $('.pseg [aria-pressed=true]').textContent === 'Month', title());
    await kind('Week'); await step(1);
    ok('period: back to this week', title() === 'This week');
    await kind('Month');
    const mr = L.periodRange('month', today);
    ok('period: Month has one bar per day', title() === monthName(today) && $$('.pchart.pages .pbars i').length === L.diffDays(mr.from, mr.to) + 1 && $('[data-act=period-step][data-step="1"]').disabled);
    await step(-1);
    const pm = L.periodRange('month', L.addDays(mr.from, -1));
    ok('period: previous month length', title() === monthName(pm.from) && $$('.pchart.pages .pbars i').length === L.diffDays(pm.from, pm.to) + 1 && !$('[data-act=period-step][data-step="1"]').disabled, title());
    await kind('Year');
    ok('period: Year has twelve bars and top lists', $$('.pchart.pages .pbars i').length === 12 && txt().includes('Top genres') && txt().includes('Top authors') && $('.paxis').textContent === 'JFMAMJJASOND', title());
    const lists = [...$$('.lines')].filter((p) => /Top (genres|authors)/.test(p.textContent));
    const rows = (p) => [...p.querySelectorAll(':scope > div')].slice(1).map((r) => [...r.querySelectorAll('span')].map((s) => s.textContent).join(' '));
    const sy = L.periodStats(store(), 'year', today, today);
    ok('period: top genres and authors count finished books', rows(lists[0]).join('|') === sy.genres.map((g) => g.name + ' ' + g.count).join('|') && rows(lists[1]).join('|') === sy.authors.map((g) => g.name + ' ' + g.count).join('|') && rows(lists[0])[0].startsWith('Fantasy'), rows(lists[0]).join('|'));
    ok('period: Year figures cover the whole year so far', figs().includes(' of ' + (L.diffDays(yr + '-01-01', today) + 1) + ' days goal met'), figs());
    await kind('Day');
    ok('period: Day lists the entries of today', title() === 'Today' && $$('#dayentries > div').length === 2 && $('#dayentries').textContent.includes('Alpha') && $('#dayentries').textContent.includes('30 pages · 40 min') && $('#dayentries').textContent.includes('20 min listened') && !$('.pbars'));
    await step(-1);
    ok('period: previous day', title() === 'Yesterday' && !$('[data-act=period-step][data-step="1"]').disabled);
    await go('#/'); await go('#/stats');
    ok('period: reset to Week when leaving Stats', $('.pseg [aria-pressed=true]').textContent === 'Week' && title() === 'This week');
    ok('stats: Reading log link and no backup', !!$('a.logrow[href="#/log"]') && !txt().includes('Backup'));
  }
}
