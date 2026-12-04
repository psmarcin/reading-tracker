import { L, ok, tick, D, W, open, $, $$, v2, store, click, until } from './helpers.js';

// --- feedback-fixes: date pickers keep focus, Log button shadow, shelf summary counts ---
export default async function () {
  const today = L.localDate(new Date()), year = today.slice(0, 4), later = L.addDays(today, 5);
  const bk = (id, extra = {}) => ({ id, title: 'Book ' + id, author: 'A. Writer', totalPages: 300, createdOn: L.addDays(today, -400), ...extra });
  const fin = (id, extra) => bk(id, { status: 'finished', startedOn: L.addDays(today, -20), finishedOn: today, ...extra });
  const put = (books, entries, hash) => { localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries))); return open(hash); };

  // Finish by: change while the input is focused saves but keeps the input; the re-render comes on blur
  await put([bk('r')], [{ bookId: 'r', date: L.addDays(today, -1), page: 60 }], '#/book/r');
  const el = $('#target');
  el.focus();
  el.value = later;
  el.dispatchEvent(new Event('change', { bubbles: true }));
  await tick();
  ok('finish by: saved while focused', store().books.find((b) => b.id === 'r').target === later);
  ok('finish by: same input still in the page and focused', el.isConnected && D().activeElement === el && el.value === later);
  ok('finish by: no re-render yet', !$('#need'));
  el.blur();
  await tick();
  ok('finish by: re-rendered on blur, need line shown', $('#need')?.textContent.includes('pages a day') && $('#target') !== el, $('#need')?.textContent);

  // a second change burst while focused still renders once
  const el2 = $('#target');
  el2.focus();
  for (const d of [L.addDays(today, 6), L.addDays(today, 7)]) { el2.value = d; el2.dispatchEvent(new Event('change', { bubbles: true })); }
  await tick();
  ok('finish by: last value saved after several changes', store().books.find((b) => b.id === 'r').target === L.addDays(today, 7) && el2.isConnected);
  el2.blur();
  await tick();
  ok('finish by: one render after blur', $('#target') !== el2 && $('#target').value === L.addDays(today, 7));

  // pause until a date: the sheet stays open while the picker is focused, pauses on blur
  await click('[data-act=pause]');
  const pi = D().querySelector('#pause input[data-act=pause-date]');
  pi.focus();
  pi.value = L.addDays(today, 3);
  pi.dispatchEvent(new Event('change', { bubbles: true }));
  await tick();
  ok('pause date: sheet open and book still reading while focused', D().getElementById('pause').open && store().books.find((b) => b.id === 'r').status === 'reading');
  pi.blur();
  await until(() => store().books.find((b) => b.id === 'r').status === 'paused');
  ok('pause date: paused until that day after blur', store().books.find((b) => b.id === 'r').pausedUntil === L.addDays(today, 3) && !D().getElementById('pause').open);

  // log window Other day: the input survives the change while focused
  await put([bk('r')], [{ bookId: 'r', date: L.addDays(today, -1), page: 60 }], '#/');
  await click('nav .fab');
  await until(() => D().querySelector('#log input[data-act=pick]'));
  const oi = D().querySelector('#log input[data-act=pick]');
  oi.focus();
  oi.value = L.addDays(today, -3);
  oi.dispatchEvent(new Event('change', { bubbles: true }));
  await tick();
  ok('log window other day: input kept while focused', oi.isConnected && D().activeElement === oi);
  oi.blur();
  await tick();
  ok('log window other day: day applied after blur', D().querySelector('#log .other.on') !== null);

  // Log button: neutral shadow, no accent halo
  await put([bk('r')], [], '#/');
  const sh = W().getComputedStyle($('nav .fab')).boxShadow;
  ok('log button: shadow is neutral black, not the accent', /rgba?\(0, 0, 0/.test(sh) && !/rgb\(2[0-9]{2}, 1[0-9]{2}/.test(sh), sh);
  for (const t of ['light', 'dark']) {
    D().documentElement.setAttribute('data-theme', t);
    ok('log button: ' + t + ' shadow neutral', /rgba?\(0, 0, 0/.test(W().getComputedStyle($('nav .fab')).boxShadow));
  }

  // shelf summary: pages = full length of finished paper and ebooks; audiobooks as hours listened
  const books = [fin('p', { totalPages: 300, startPage: 100 }), fin('e', { format: 'ebook', totalPages: 200 }), fin('a', { format: 'audio', totalPages: 6300 }), fin('old', { finishedOn: (Number(year) - 1) + '-05-01', totalPages: 999 })];
  await put(books, [], '#/shelf');
  const lead = $('.lead').textContent.replace(/\s+/g, ' ');
  ok('shelf: pages are full length, listened time in hours', $('.lead b').textContent === '3' && lead.includes('500 pages · 105 h listened'), lead);
  await put([fin('a', { format: 'audio', totalPages: 45 })], [], '#/shelf');
  ok('shelf: under an hour shows minutes, no pages-as-minutes', $('.lead').textContent.includes('0 pages · 45 min listened'), $('.lead').textContent);
  await put([fin('p', { totalPages: 120 })], [], '#/shelf');
  ok('shelf: no listened part without audiobooks', !$('.lead').textContent.includes('listened'), $('.lead').textContent);
}
