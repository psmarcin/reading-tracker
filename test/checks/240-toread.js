import { L, ok, tick, D, W, open, txt, go, store, $, $$, sh, click, fill, today, yest, d3, v2 } from './helpers.js';

export default async function () {
  let form;
  { // to read
    const mkT = (id, title, author, extra = {}) => ({ id, title, author, totalPages: 300, createdOn: L.addDays(today, -9), ...extra });
    const tr = (id, title, author) => mkT(id, title, author, { status: 'toread', statusLog: [{ status: 'toread', on: L.addDays(today, -3) }] });
    const seedT = (books, entries = []) => { localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries))); return open('#/'); };
    // add form
    localStorage.clear(); await open('#/add'); form = $('form[data-act=add]');
    ok('to read: add form has no Reading now / To read choice', !$('[name=list]') && !txt().includes('To read') && !txt().includes('Reading now'));
    fill(form, { title: 'Default One', author: 'Ann', totalPages: '200' }); form.requestSubmit(); await tick();
    ok('to read: every added book is reading', store().books[0].status === 'reading' && !store().books[0].statusLog.length && $$('button.book').length === 1 && W().location.hash === '#/');
    const p1 = store().books[0];
    await go('#/edit/' + p1.id);
    // shelf
    await seedT([mkT('r1', 'Reading A', 'Ann'), tr('t1', 'Pile One', 'Zed Writer'), tr('t2', 'Pile Two', 'Yan Other'), mkT('pa1', 'Paused A', 'Pam', { status: 'paused' }), mkT('f1', 'Done Book', 'Dee', { status: 'finished', finishedOn: yest, startedOn: d3 })]);
    await go('#/shelf');
    const heads2 = $$('main h2.year, main summary').map((e) => e.textContent.split(' · ')[0]);
    ok('to read: no To read section, the Paused fold counts them (3)', !heads2.some((h) => h.startsWith('To read')) && heads2.join('|') === 'Currently Reading|Read|2026|Paused (3)', heads2.join('|'));
    const sec = $$('details.fold').find((d) => d.querySelector('summary').textContent === 'Paused (3)');
    ok('to read: the fold is closed until opened', !sec.open);
    sec.open = true; await tick();
    const rowOf = (t) => [...sec.querySelectorAll('.plain')].find((r) => r.textContent.includes(t));
    ok('to read: old To read books say "not started" with a Start button, the paused one keeps Resume', rowOf('Pile One').textContent.includes('not started') && rowOf('Pile Two').textContent.includes('not started') && rowOf('Pile One').querySelector('button[data-act=start]').textContent === 'Start' && !rowOf('Paused A').textContent.includes('not started') && !!rowOf('Paused A').querySelector('button[data-act=resume]') && rowOf('Pile One').querySelectorAll('.cover').length === 1 && /^#\/book\/t1$/.test(rowOf('Pile One').querySelector('a').getAttribute('href')));
    ok('to read: Start is a 44px target', [...sec.querySelectorAll('button[data-act=start]')].every((b) => b.getBoundingClientRect().height >= 44 && b.getBoundingClientRect().width >= 44));
    ok('to read: not in the Read summary or list', $('.lead b').textContent === '1' && !$$('.grp').some((g) => g.textContent.includes('Pile')));
    const q2 = async (v) => { const i = $('#shelf-q'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); await tick(); };
    await q2('zed');
    ok('to read: search by author keeps the book in the fold, hides the other', !sec.querySelector('.plain[data-q*="zed"]').hidden && sec.querySelector('.plain[data-q*="yan"]').hidden && !sec.hidden);
    await q2('nomatchatall');
    ok('to read: no match hides the fold', sec.hidden);
    await q2('');
    await seedT([mkT('r1', 'Reading A', 'Ann')]); await go('#/shelf');
    ok('to read: with none there is no To read or Paused text', !txt().includes('To read') && !txt().includes('Paused'));
    // book page
    await seedT([mkT('r1', 'Reading A', 'Ann'), tr('t1', 'Pile One', 'Zed Writer')]); await go('#/book/t1');
    ok('to read: page shows the status To read and Start reading', $('.pill').textContent === 'To read' && $('.pill').classList.contains('toread') && !!$('[data-act=start]') && $('[data-act=start]').textContent === 'Start reading');
    ok('to read: page has no Log a day, Pause, Finish, Finish by', !$('[data-act=log-book]') && !$('[data-act=pause]') && !$('[data-act=finish]') && !$('#target') && !txt().includes('Finish by'));
    ok('to read: page still offers Edit and Delete, Back is the in-app Back', !!$('a[href="#/edit/t1"]') && !!$('[data-act=del-book]') && $('.back').dataset.act === 'book-back');
    ok('to read: page shows no progress, log or start date', !$('.meter') && !$('details.log') && !txt().includes('0%'));
    { const rgb = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number), lum = ([r, g, b]) => { const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
      const cs = W().getComputedStyle($('.pill')), a = lum(rgb(cs.color)), b = lum(rgb(cs.backgroundColor)), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      ok('to read: pill text contrast at least 4.5:1', ratio >= 4.5, ratio.toFixed(2)); }
    await click('[data-act=start]');
    ok('to read: Start reading makes it reading from today and goes Home', store().books[1].status === 'reading' && store().books[1].startedOn === today && store().books[1].statusLog.at(-1).status === 'reading' && W().location.hash === '#/' && $$('button.book').length === 2 && L.validateBlob(store()) === null, JSON.stringify(store().books[1]));
    await go('#/book/t1');
    ok('to read: after Start the page is a reading book page', $('.pill').textContent === 'Reading' && !!$('[data-act=finish]') && !!$('[data-act=pause]') && !$('[data-act=start]'));
    // start from the shelf
    await seedT([mkT('r1', 'Reading A', 'Ann'), tr('t1', 'Pile One', 'Zed Writer'), tr('t2', 'Pile Two', 'Yan Other')]); await go('#/shelf');
    await click('button[data-act=start][data-id=t2]');
    ok('to read: Start on the Shelf: reading, started today, on Home', store().books[2].status === 'reading' && store().books[2].startedOn === today && W().location.hash === '#/' && $$('button.book').some((b) => b.textContent.includes('Pile Two')) && !$$('button.book').some((b) => b.textContent.includes('Pile One')));
    await go('#/shelf');
    ok('to read: the Paused fold now counts one left', $$('details.fold summary').some((h) => h.textContent === 'Paused (1)'));
    // leaks: Home, log window, goals, stats, summary, timer
    await seedT([mkT('r1', 'Reading A', 'Ann'), mkT('r2', 'Reading B', 'Bob'), tr('t1', 'Pile One', 'Zed Writer')], [{ bookId: 'r1', date: yest, page: 40 }]);
    const homeBefore = txt();
    ok('to read: Home lists only reading books', $$('button.book').length === 2 && !homeBefore.includes('Pile One'));
    await click('[data-act=log-open]');
    ok('to read: the log window book list leaves it out', sh().open && $$('#log .pick, #log button.pick').length === 2 && !sh().textContent.includes('Pile One'), sh().textContent);
    await click('[data-act=sheet-close]');
    const withoutT = v2([mkT('r1', 'Reading A', 'Ann'), mkT('r2', 'Reading B', 'Bob')], [{ bookId: 'r1', date: yest, page: 40 }]);
    ok('to read: goals, streaks and totals come out the same with and without it', JSON.stringify(L.dayProgress(store(), today)) === JSON.stringify(L.dayProgress(withoutT, today)) && JSON.stringify(L.pagesByDay(store())) === JSON.stringify(L.pagesByDay(withoutT)) && JSON.stringify(L.milestones(store(), today)) === JSON.stringify(L.milestones(withoutT, today)) && JSON.stringify(L.yearSummary(store(), today.slice(0, 4))) === JSON.stringify(L.yearSummary(withoutT, today.slice(0, 4))));
    await go('#/calendar');
    ok('to read: Calendar does not mention it', !txt().includes('Pile One'));
    await go('#/book/t1');
    ok('to read: the timer cannot run on it (no log button, liveTimer needs reading)', !$('[data-act=log-book]') && !$('[data-act=timer-start]'));
    ok('to read: an export with the status imports (valid) and old blobs stay valid', L.validateBlob(store()) === null && L.validateBlob(withoutT) === null);
    ok('to read: book page fits a narrow screen', D().documentElement.scrollWidth <= 390);
    await go('#/shelf'); ok('to read: shelf fits a narrow screen', D().documentElement.scrollWidth <= 390);
  }
}
