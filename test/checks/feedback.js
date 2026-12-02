import { L, ok, tick, D, W, open, txt, go, store, $, rc, click, today, yest, d2, d3, v2 } from './helpers.js';

export default async function () {
  { // book-page-feedback: finish logs the rest, audiobook recap, Back, clearing Started
    const seedF = (books, entries) => { localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries))); return open('#/'); };
    const mkF = (id, title, extra = {}) => ({ id, title, author: 'Au', totalPages: 662, createdOn: L.addDays(today, -9), ...extra });
    const finishToday = async (id) => {
      await go('#/book/' + id); await click('[data-act=finish]');
      await click('[data-act=recap-next]');
      const step2 = rc().textContent.replace(/\s+/g, ' ');
      await click('[data-act=recap-next]');
      const pick = $('#recap-date'); pick.value = today; pick.dispatchEvent(new Event('change', { bubbles: true }));
      await click('[data-act=recap-done]');
      return step2;
    };
    // paperback 640/662 finished today: the 22 pages count today
    await seedF([mkF('w', 'Wind')], [{ bookId: 'w', date: yest, page: 640 }]);
    await go('#/book/w'); await click('[data-act=finish]'); await click('[data-act=recap-next]');
    ok('finish rest: the recap counts the rest (22 more pages)', rc().textContent.includes('Pages') && rc().textContent.includes('662'), rc().textContent.replace(/\s+/g, ' '));
    await click('[data-act=recap-next]');
    ok('finish rest: the date picker cannot go before the last logged day', $('#recap-date').min === yest && $('#recap-date').max === today);
    { const pick = $('#recap-date'); pick.value = d2; pick.dispatchEvent(new Event('change', { bubbles: true })); }
    ok('finish rest: a day before the last logged day is not taken', $('#recap-date').value === yest);
    { const pick = $('#recap-date'); pick.value = today; pick.dispatchEvent(new Event('change', { bubbles: true })); }
    await click('[data-act=recap-done]');
    ok('finish rest: saves an entry at the total on the finish day', store().books[0].status === 'finished' && store().books[0].finishedOn === today && store().entries.some((e) => e.bookId === 'w' && e.date === today && e.page === 662) && store().entries.length === 2, JSON.stringify(store().entries));
    ok('finish rest: today shows 22 pages and the goal is met', L.countedOn(store(), today).pages === 22 && L.dayProgress(store())[today] >= 1, JSON.stringify(L.countedOn(store(), today)));
    await go('#/stats'); await click('[data-act=period][data-kind=day]');
    ok('finish rest: Stats Day shows 22 pages', txt().includes('22'), txt().slice(0, 400));
    // already at the total: no second entry
    await seedF([mkF('w', 'Wind')], [{ bookId: 'w', date: yest, page: 662 }]);
    await finishToday('w');
    ok('finish rest: already at the total adds no entry', store().books[0].status === 'finished' && store().entries.length === 1, JSON.stringify(store().entries));
    // audiobook added today with nothing logged: Listened 5 h 59 min
    await seedF([mkF('u', 'Listen', { format: 'audio', totalPages: 359, createdOn: today })], []);
    const step2 = await finishToday('u');
    ok('audiobook recap: Listened in h min, never pages', step2.includes('Listened') && step2.includes('5 h 59 min') && !step2.includes('Pages') && !/about 359/.test(step2), step2);
    ok('audiobook recap: per day and best day in h min', (step2.match(/5 h 59 min/g) || []).length >= 3, step2);
    ok('audiobook recap: today shows 359 min listened', L.countedOn(store(), today).audioMinutes === 359 && store().books[0].status === 'finished', JSON.stringify(store().entries));
    // Back
    const mkR = (id, title, extra = {}) => mkF(id, title, { totalPages: 300, ...extra });
    await seedF([mkR('N', 'Slide book'), mkR('P', 'Pauser', { status: 'paused' })], [{ bookId: 'N', date: yest, page: 60 }]);
    await go('#/shelf'); await go('#/book/N'); await click('.back'); await tick(100);
    ok('back: Shelf -> book -> Back shows the Shelf', W().location.hash === '#/shelf' && txt().includes('Shelf'), W().location.hash);
    await go('#/stats'); await go('#/book/N'); await click('.back'); await tick(100);
    ok('back: Stats -> book -> Back shows Stats', W().location.hash === '#/stats', W().location.hash);
    await go('#/log'); await go('#/book/N'); await click('.back'); await tick(100);
    ok('back: Reading log -> book -> Back shows the log', W().location.hash === '#/log', W().location.hash);
    await open('#/book/N'); await click('.back'); await tick(100);
    ok('back: a reading book opened directly goes to Today', W().location.hash === '#/', W().location.hash);
    await open('#/book/P'); await click('.back'); await tick(100);
    ok('back: another book opened directly goes to the Shelf', W().location.hash === '#/shelf', W().location.hash);
    await open('#/book/N');
    ok('back: the edge-swipe strip is on and the swipe clicks the same Back', !D().getElementById('edge').hidden && $('.back').dataset.act === 'book-back');
    // edit and save: Back does not reopen the form
    await seedF([mkR('N', 'Slide book')], [{ bookId: 'N', date: yest, page: 60 }]);
    await go('#/shelf'); await go('#/book/N'); await go('#/edit/N'); { const form = $('form[data-act=edit]'); form.requestSubmit(); await tick(); }
    await click('.back'); await tick(100);
    ok('back: after saving an edit Back does not reopen the form', !W().location.hash.startsWith('#/edit') && !W().location.hash.startsWith('#/book'), W().location.hash);
    // clearing Started
    await seedF([mkR('p', 'Pageone'), mkR('s', 'Startone', { startedOn: d3 })], [{ bookId: 'p', date: d3, page: 50 }, { bookId: 'p', date: yest, page: 120 }]);
    await go('#/book/p'); await click('[data-act=date-edit][data-field=start]');
    { const df = $('form[data-act=date-save]'); df.on.value = ''; df.requestSubmit(); await tick(); }
    ok('clear Started: with logged days the field stays open with the message', !!$('form[data-act=date-save]') && $('form[data-act=date-save] .msg').textContent === 'Started follows the first logged day, ' + new Date(d3 + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + '.' && store().books[0].startedOn === null, $('form[data-act=date-save] .msg').textContent);
    await go('#/book/s'); await click('[data-act=date-edit][data-field=start]');
    { const df = $('form[data-act=date-save]'); df.on.value = ''; df.requestSubmit(); await tick(); }
    ok('clear Started: without logged days it clears as before', !$('form[data-act=date-save]') && store().books[1].startedOn === null && $('.bdates').textContent.includes('Not yet'), $('.bdates').textContent);
  }
}
