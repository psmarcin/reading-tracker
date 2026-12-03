import { L, ok, tick, D, open, txt, go, store, $, $$, click, today, yest, v2 } from './helpers.js';

export default async function () {
  // --- book-goals: Books per month / year, Finish by ---
  {
    const bg = (id, title, extra = {}) => ({ id, title, totalPages: 300, createdOn: L.addDays(today, -40), ...extra });
    const put = (books, entries, settings) => { const d = v2(books, entries); if (settings) d.settings = { ...d.settings, ...settings }; localStorage.setItem('reading-tracker', JSON.stringify(d)); return open('#/'); };
    const setField = async (name, v) => { const i = $('[name="' + name + '"]'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); await tick(); };
    const monthStart = today.slice(0, 8) + '01';
    const fin = (id, on) => bg(id, 'Done ' + id, { status: 'finished', finishedOn: on });
    // goals in settings
    await put([bg('a', 'Reading')], []);
    ok('book goals: no progress on Home while both are off', !$('.bgoals'));
    await go('#/settings');
    ok('book goals: off by default, empty fields', txt().includes('Books per month') && txt().includes('Books per year') && $('[name="books-month"]').value === '' && $('[name="books-year"]').value === '' && !store().settings.bookGoals);
    await setField('books-month', '3');
    ok('book goals: a goal is stored', store().settings.bookGoals.month === 3 && store().settings.bookGoals.year === null && $('[name="books-month"]').value === '3', JSON.stringify(store().settings));
    await setField('books-month', '0');
    ok('book goals: 0 refused, goal unchanged', !!$('#set-msg').textContent && store().settings.bookGoals.month === 3);
    await setField('books-year', 'many');
    ok('book goals: text refused', !!$('#set-msg').textContent && store().settings.bookGoals.year === null);
    await setField('books-year', '24');
    await setField('books-month', '');
    ok('book goals: empty turns a goal off', store().settings.bookGoals.month === null && store().settings.bookGoals.year === 24 && $('[name="books-month"]').value === '');
    ok('book goals: fields are 44px or more tall', $$('[name^="books-"]').every((e) => e.getBoundingClientRect().height >= 44));
    // progress on Home
    const lastYear = (today.slice(0, 4) - 1) + '-12-31';
    await put([bg('a', 'Reading'), fin('f1', monthStart), fin('f2', monthStart), ...Array.from({ length: 12 }, (_, i) => fin('y' + i, today.slice(0, 4) + '-01-05')), fin('old', lastYear)], [],
      { bookGoals: { month: 3, year: 24 } });
    const rows = () => $$('.bgoals .bgrow').map((r) => r.querySelector('span').textContent);
    ok('home: both goals with counts', rows().join('|') === '2 of 3 books this month|14 of 24 this year', rows().join('|'));
    ok('home: a thin bar each, at the share done', $$('.bgoals .meter').length === 2 && $$('.bgoals .meter i').map((i) => Math.round(parseFloat(i.style.width))).join() === '67,58' && $('.bgoals .meter').getBoundingClientRect().height <= 8);
    ok('home: progress sits under the goal card', !!($('.goal').compareDocumentPosition($('.bgoals')) & 4) && !!($('.bgoals').compareDocumentPosition($('a.add')) & 4));
    await put([bg('a', 'Reading'), fin('f1', monthStart)], [], { bookGoals: { month: null, year: 5 } });
    ok('home: only the goal that is on', rows().join('|') === '1 of 5 this year', rows().join('|'));
    await put([bg('a', 'Reading'), fin('f1', monthStart), fin('f2', monthStart), fin('f3', monthStart), fin('f4', monthStart)], [], { bookGoals: { month: 3, year: null } });
    ok('home: goal exceeded keeps the real count, bar full', rows().join('|') === '4 of 3 books this month' && $('.bgoals .meter i').style.width === '100%');
    ok('home: no sideways overflow with goals', D().documentElement.scrollWidth <= 390);
    // Finish by
    const ahead = L.addDays(today, 9), pass = L.addDays(today, -1);
    await put([bg('a', 'Targeted', { totalPages: 300, target: ahead }), bg('c', 'Plain')], [{ bookId: 'a', date: yest, page: 120 }]);
    ok('home card: daily amount to the date', $$('.rail .card').find((c) => c.textContent.includes('Targeted')).querySelector('.need').textContent === '18 pages a day to finish by ' + new Date(ahead + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), $('.rail').textContent);
    ok('home card: none without a target', !$$('.rail .card').find((c) => c.textContent.includes('Plain')).querySelector('.need'));
    await go('#/book/a');
    ok('book page: shows Finish by and the amount', $('#target').value === ahead && $('#need').textContent.startsWith('18 pages a day to finish by'), $('#need')?.textContent);
    ok('book page: date input is today or later and 44px', $('#target').min === today && $('#target').getBoundingClientRect().height >= 44);
    await go('#/book/c');
    ok('book page: no amount without a target, no Clear', !$('#need') && !$('[data-act=target-clear]') && $('#target').value === '');
    const pick = async (v) => { const i = $('#target'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); await tick(); };
    await pick(L.addDays(today, 4));
    ok('set a target: stored and shown', store().books.find((b) => b.id === 'c').target === L.addDays(today, 4) && $('#need').textContent.startsWith('60 pages a day'), $('#need')?.textContent);
    await pick(pass);
    ok('past date refused, target unchanged', !!$('#target-msg').textContent && store().books.find((b) => b.id === 'c').target === L.addDays(today, 4));
    await click('[data-act=target-clear]');
    ok('clear: no target, no amount', !('target' in store().books.find((b) => b.id === 'c')) && !$('#need') && L.validateBlob(store()) === null);
    // target today, audiobook, passed, other statuses
    await put([bg('t', 'Today', { target: today }), bg('u', 'Listen', { format: 'audio', totalPages: 600, target: ahead })], [{ bookId: 'u', date: yest, page: 300 }]);
    ok('target today: all that is left', $$('.rail .card').find((c) => c.textContent.includes('Today')).querySelector('.need').textContent.startsWith('300 pages a day'), $('.rail').textContent);
    ok('audiobook: minutes a day', $$('.rail .card').find((c) => c.textContent.includes('Listen')).querySelector('.need').textContent.startsWith('30 min a day to finish by'));
    await put([bg('p', 'Late', { target: pass })], []);
    ok('target passed: neutral wording on card and page', $('.rail .need').textContent === 'Target passed'); await go('#/book/p');
    ok('target passed on the page', $('#need').textContent === 'Target passed' && $('#target').value === pass);
    await put([bg('z', 'Paused', { status: 'paused', target: ahead }), bg('r', 'Read', { status: 'finished', finishedOn: yest, target: pass })], []);
    await go('#/book/z'); ok('paused book: no Finish by', !$('#target') && !$('#need'));
    await go('#/book/r'); ok('read book: no Finish by, never "passed"', !$('#target') && !txt().includes('Target passed'));
    await go('#/shelf'); ok('read book with an old target is fine on the shelf', !txt().includes('Target passed'));
    // import keeps both
    const exported = v2([bg('e', 'Exp', { target: ahead })], []); exported.settings = { ...exported.settings, bookGoals: { month: 2, year: null } };
    ok('export with goals and a target is valid', L.validateBlob(exported) === null);
    await put([bg('a', 'Reading')], []); await go('#/settings');
    ok('settings with narrow screen: no sideways overflow', D().documentElement.scrollWidth <= 390);
  }
}
