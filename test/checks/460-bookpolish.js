import { L, ok, tick, D, W, open, txt, go, store, $, $$, sh, click, openBook, setDay, type, calc, save, today, yest, d2, jpeg, v2 } from './helpers.js';

// --- book-page-polish: audiobook log window without minutes and timer, book page header, photo covers, minutes in the book log ---
export default async function () {
  const cur = today.slice(0, 7), year = today.slice(0, 4), TK = 'reading-tracker-timer';
  const longTitle = 'A Very Long Book Title That Keeps Going Past Forty Characters Easily';
  const bk = (id, title, extra = {}) => ({ id, title, author: 'A. Writer', totalPages: 300, createdOn: L.addDays(today, -400), ...extra });
  const put = (books, entries, hash = '#/', settings) => { const d = v2(books, entries); if (settings) d.settings = { ...d.settings, ...settings }; localStorage.setItem('reading-tracker', JSON.stringify(d)); return open(hash); };

  // 1. audiobook log window: no Minutes field, no timer; paper and e-book keep both
  localStorage.removeItem(TK);
  await put([bk('a', 'Audio one', { format: 'audio', totalPages: 600 }), bk('p', 'Paper one')],
    [{ bookId: 'a', date: d2, page: 60, minutes: 50 }, { bookId: 'p', date: d2, page: 100 }]);
  await openBook('Audio one');
  ok('audio: no Minutes field, no timer row', !sh().querySelector('[name=minutes]') && !sh().querySelector('[data-act=timer-start]') && !sh().querySelector('#elapsed') && !sh().textContent.includes('Start timer'));
  await setDay(yest);
  type('h', 1); type('m', 30); await tick();
  ok('audio: the change comes from the position', calc().includes('+30 min'), calc());
  await save();
  const ae = store().entries.find((e) => e.bookId === 'a' && e.date === yest);
  ok('audio: saved with minutes null', !sh().open && ae && ae.page === 90 && ae.minutes === null, JSON.stringify(store().entries));
  ok('audio: day counts the position change toward the goal', L.countedOn(store(), yest).audioMinutes === 30, JSON.stringify(L.countedOn(store(), yest)));
  // an older entry with minutes does not go stale: saving the same day replaces it
  await openBook('Audio one'); await setDay(d2);
  type('h', 1); type('m', 10); await save();
  ok('audio: saving over an older entry drops its minutes', store().entries.find((e) => e.bookId === 'a' && e.date === d2)?.minutes === null, JSON.stringify(store().entries));
  await openBook('Paper one');
  ok('paper: Minutes field and Start timer remain', !!sh().querySelector('[name=minutes]') && !!sh().querySelector('[data-act=timer-start]'));
  await click('[data-act=sheet-close]');
  // a timer already running on an audiobook is dropped, never shown
  localStorage.setItem(TK, JSON.stringify({ bookId: 'a', start: Date.now() - 600000 }));
  await open('#/');
  ok('audio: a running timer is dropped; Today shows no mark', !txt().includes('Timer running') && !localStorage.getItem(TK));
  await openBook('Audio one');
  ok('audio: window shows no timer after a stale one', !sh().querySelector('#elapsed') && !sh().textContent.includes('Timer running'));
  await click('[data-act=sheet-close]');

  // 2. book page header, long and short titles, with a cover photo
  await put([bk('l', longTitle, { cover: jpeg('#c33') }), bk('s', 'Short', { cover: jpeg('#39c') })], [{ bookId: 'l', date: yest, page: 50 }, { bookId: 's', date: yest, page: 50 }], '#/book/l');
  await tick(300);
  const head = () => ({ h1: $('.dhead h1'), cv: $('.dhead .cover'), box: $('.dhead').getBoundingClientRect() });
  let h = head();
  ok('header: cover top aligns with the title top (long title)', Math.abs(h.cv.getBoundingClientRect().top - h.box.top) < 2, h.cv.getBoundingClientRect().top + ' vs ' + h.box.top);
  const longSize = parseFloat(W().getComputedStyle(h.h1).fontSize);
  ok('header: long title is smaller and does not overflow at 390', h.h1.classList.contains('long') && longSize < 27 && D().documentElement.scrollWidth <= 390 && h.h1.getBoundingClientRect().right <= 390, longSize + '/' + D().documentElement.scrollWidth);
  await go('#/book/s'); await tick(200);
  h = head();
  ok('header: short title keeps the normal size', !h.h1.classList.contains('long') && parseFloat(W().getComputedStyle(h.h1).fontSize) > longSize);

  // 3. photo covers have no padding anywhere and fill their box; generated covers keep theirs
  await put([bk('f', 'Finished photo', { cover: jpeg('#c33'), status: 'finished', startedOn: cur + '-01', finishedOn: cur + '-01' }), bk('r', 'Reading photo', { cover: jpeg('#39c') }), bk('g', 'Plain generated', { status: 'finished', startedOn: cur + '-01', finishedOn: cur + '-01' })],
    [{ bookId: 'f', date: yest, page: 300 }, { bookId: 'r', date: yest, page: 40 }, { bookId: 'g', date: yest, page: 300 }], '#/', { bookGoals: { month: 4, year: 12, months: {} } });
  await tick(400);
  const seen = {};
  const scan = async (name, hash) => {
    if (hash) { await go(hash); await tick(250); }
    const photos = $$('.cover.photo');
    const bad = photos.filter((c) => { const s = W().getComputedStyle(c), i = c.querySelector('img').getBoundingClientRect(), r = c.getBoundingClientRect(); return parseFloat(s.paddingTop) + parseFloat(s.paddingLeft) + parseFloat(s.paddingBottom) + parseFloat(s.paddingRight) !== 0 || Math.abs(i.height - r.height) > 1 || Math.abs(i.width - r.width) > 1; });
    seen[name] = photos.length;
    ok('photo covers: ' + name + ' fill their box with no padding', photos.length > 0 && bad.length === 0, name + ' photos ' + photos.length + ' bad ' + bad.length);
  };
  await scan('Today', '#/');
  await scan('Books grid', '#/shelf');
  await scan('Goals', '#/goals');
  await scan('month slots', '#/month/' + cur);
  await scan('year grid', '#/year/' + year);
  await go('#/calendar'); await tick(200);
  const day = $('[data-act=day], .cal [data-date="' + yest + '"], [data-date="' + yest + '"]'); if (day) { day.click(); await tick(250); }
  await scan('calendar day');
  await scan('book page', '#/book/r');
  await go('#/'); await tick(200);
  await openBook('Reading photo'); await tick(100);
  ok('photo covers: log window', (() => { const c = sh().querySelector('.cover.photo'); return !!c && parseFloat(W().getComputedStyle(c).paddingTop) === 0; })());
  await click('[data-act=sheet-close]');
  await openBook('Reading photo'); await click('[data-act=log-finish]'); await tick(150);
  ok('photo covers: finish sheet', (() => { const c = D().getElementById('recap').querySelector('.cover.photo'); return !c || parseFloat(W().getComputedStyle(c).paddingTop) === 0; })());
  await click('[data-act=recap-cancel]');
  await go('#/month/' + cur); await tick(200);
  const gen = $('.slot .cover:not(.photo)');
  ok('generated cover keeps its padding in a slot', !!gen && parseFloat(W().getComputedStyle(gen).paddingTop) > 2);

  // 4. book page log: minutes when entered
  await put([bk('m', 'Minutes book'), bk('u', 'Audio log', { format: 'audio', totalPages: 600 })],
    [{ bookId: 'm', date: d2, page: 20, minutes: 13 }, { bookId: 'm', date: yest, page: 40, minutes: null }, { bookId: 'u', date: yest, page: 30, minutes: 25 }], '#/book/m');
  $('details.log').open = true; await tick();
  const rows = $$('details.log tbody tr').map((r) => [...r.children].map((c) => c.textContent.trim()));
  ok('log: Min column shows the entered minutes, empty otherwise', $$('details.log th').map((x) => x.textContent).join() === 'Day,Page,Read,Min,' && rows[0][3] === '' && rows[1][3] === '13', JSON.stringify(rows));
  ok('log: Min cell is not tiny to tap-edit (row still editable)', !!$('details.log tr[data-act=edit-day]'));
  await go('#/book/u'); $('details.log').open = true; await tick();
  ok('log: audiobook has no Min column, Read stays in minutes', !$$('details.log th').some((x) => x.textContent === 'Min') && $('details.log tbody').textContent.includes('+30'));
  await go('#/book/m'); $('details.log').open = true; await tick();
  await click('button.cell[data-date="' + d2 + '"]');
  ok('log: editing a row still works with the Min column', !!$('form[data-act=edit-day-save] input[name=day]'));
}
