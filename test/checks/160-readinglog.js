import { L, ok, tick, D, W, open, txt, go, store, $, $$, toast, click, fill, today, yest, d2, d3, v2, seed } from './helpers.js';

export default async function () {
  // --- reading-log-view ---
  {
    const seed = (books, entries) => { localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries))); };
    const bk = (id, title, extra = {}) => ({ id, title, author: 'A', totalPages: 400, createdOn: d3, startedOn: d3, ...extra });
    const ent = () => D().getElementById('entry');
    const edit = async (id, date, vals) => { await click('[data-act=entry-edit][data-id="' + id + '"][data-date="' + date + '"]'); fill(ent().querySelector('form'), vals); ent().querySelector('form').requestSubmit(); await tick(); };
    // Two books on one day
    seed([bk('p', 'Paper', { totalPages: 300 }), bk('a', 'Listen', { format: 'audio', totalPages: 600 })], [{ bookId: 'p', date: today, page: 6 }, { bookId: 'a', date: today, page: 5 }]);
    await open('#/log');
    ok('log: two books on one day show 110%, met, both entries', $$('.logday').length === 1 && $('.logday .share').textContent.includes('110%') && $('.logday .share.met') && $$('.logday .entry').length === 2, txt());
    ok('log: entries show pages and audiobook minutes', txt().includes('+6 pages') && txt().includes('+5 min listened'));
    await click('[data-act=log-back]');
    // From Home and from Stats
    await open('#/'); await click('a.gtop');
    ok('log: goal card on Home opens the Reading log', W().location.hash === '#/log' && $('h1').textContent === 'Reading log');
    await open('#/stats');
    ok('log: Stats has the Reading log row first', $('#app > a.logrow') === $('#app').children[1]);
    await click('#app > a.logrow');
    ok('log: Stats row opens the Reading log', W().location.hash === '#/log');
    // Older days
    seed([bk('p', 'Paper', { totalPages: 1000 })], Array.from({ length: 45 }, (_, i) => ({ bookId: 'p', date: L.addDays(today, -i), page: 45 - i })));
    await open('#/log');
    ok('log: 30 days first, newest on top', $$('.logday').length === 30 && $('.logday h2').textContent === 'Today');
    await click('[data-act=log-more]');
    ok('log: Show older adds the remaining 15, button gone', $$('.logday').length === 45 && !$('[data-act=log-more]'));
    await go('#/stats'); await go('#/log');
    ok('log: leaving resets to 30 days', $$('.logday').length === 30);
    // Edit a logged day
    const typo = () => seed([bk('p', 'Paper')], [{ bookId: 'p', date: d3, page: 300 }, { bookId: 'p', date: d2, page: 340 }, { bookId: 'p', date: yest, page: 360 }]);
    typo(); await open('#/log');
    await edit('p', d2, { page: '330' });
    const rd = L.bookLog(store(), store().books[0]);
    ok('edit: correct a typo gives +30 and +30', rd[1].read === 30 && rd[2].read === 30 && !ent().open && txt().includes('+30 pages'), JSON.stringify(rd));
    ok('edit: Undo offered after a change', !toast().hidden);
    typo(); await open('#/log');
    await edit('p', d2, { page: '370' });
    ok('edit: invalid change shows the range, changes nothing', ent().open && ent().querySelector('.msg').textContent.includes('between 300 and 360') && store().entries.find((e) => e.date === d2).page === 340, ent().querySelector('.msg').textContent);
    await edit('p', d2, { page: '330', minutes: 'x' });
    ok('edit: minutes must be a number', ent().open && ent().querySelector('.msg').textContent.includes('Minutes') && store().entries.find((e) => e.date === d2).page === 340);
    ent().close();
    seed([bk('p', 'Paper')], [{ bookId: 'p', date: d3, page: 300 }, { bookId: 'p', date: d2, page: 303, minutes: 20 }, { bookId: 'p', date: yest, page: 306 }]);
    await open('#/log');
    const share = () => $$('.logday')[1].querySelector('.share').textContent; // newest first: yesterday, then d2
    ok('edit: minutes share before', share().includes('200%'), share());
    await edit('p', d2, { minutes: '35' });
    ok('edit: minutes from the log, goal share updates', store().entries.find((e) => e.date === d2).minutes === 35 && share().includes('350%'), share());
    await edit('p', d2, { minutes: '' });
    ok('edit: empty minutes clears them', store().entries.find((e) => e.date === d2).minutes === null);
    // audiobook: hours and minutes
    seed([bk('a', 'Listen', { format: 'audio', totalPages: 600 })], [{ bookId: 'a', date: yest, page: 65, minutes: 40 }]);
    await open('#/log');
    await click('[data-act=entry-edit]');
    ok('edit: audiobook sheet has hours and minutes, prefilled', ent().querySelector('[name=h]').value === '1' && ent().querySelector('[name=m]').value === '5' && !ent().querySelector('[name=page]'));
    fill(ent().querySelector('form'), { h: '1', m: '30' }); ent().querySelector('form').requestSubmit(); await tick();
    ok('edit: audiobook position saved as minutes', store().entries[0].page === 90 && store().entries[0].minutes === 40);
    // Delete from the log, Undo
    typo(); await open('#/log');
    await click('[data-act=entry-edit][data-date="' + yest + '"]');
    await click('#entry [data-act=entry-delete]');
    ok('delete: entry gone, toast with Undo', store().entries.length === 2 && !ent().open && !toast().hidden);
    await click('#toast [data-act=undo]');
    ok('delete: Undo brings the entry back', store().entries.length === 3 && $$('.logday').length === 3);
    // rules
    await click('[data-act=entry-edit]');
    const els = [...ent().querySelectorAll('input, button')];
    ok('edit sheet: inputs 16px or more, targets 44px or more', els.every((e) => parseFloat(W().getComputedStyle(e).fontSize) >= 16 && e.getBoundingClientRect().height >= 44) && els.every((e) => W().getComputedStyle(e).touchAction === 'manipulation'), els.map((e) => e.name || e.dataset.act).join());
    ent().close();
    ok('log: entry rows and links are 44px or more', [...$$('button.entry, button.back'), ...[]].every((e) => e.getBoundingClientRect().height >= 44));
    ok('log: no sideways overflow at 390px', D().documentElement.scrollWidth <= 390, D().documentElement.scrollWidth);
  }
}
