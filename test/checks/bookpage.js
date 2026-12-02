import { L, ok, tick, W, open, txt, go, store, $, $$, rc, click, today, yest, d2, d3, v2 } from './helpers.js';

export default async function () {
  // --- book-page-v2: details, folded log, dates, quarter stars, note ---
  localStorage.setItem('reading-tracker', JSON.stringify(v2([
    { id: 'p', title: 'Pageone', author: 'Au Thor', totalPages: 300, genre: 'Fantasy', source: 'Library', series: { name: 'Saga', no: 2 }, createdOn: L.addDays(today, -9) },
    { id: 'r', title: 'Readone', author: 'Re Ader', totalPages: 300, status: 'finished', finishedOn: yest, createdOn: L.addDays(today, -9) },
    { id: 'z', title: 'Pausedone', totalPages: 300, status: 'paused', createdOn: L.addDays(today, -9) },
    { id: 'q', title: 'Quitone', totalPages: 300, status: 'dnf', createdOn: L.addDays(today, -9) },
  ], [{ bookId: 'p', date: d3, page: 50 }, { bookId: 'p', date: yest, page: 120 }, { bookId: 'r', date: d3, page: 100 }, { bookId: 'r', date: yest, page: 300 }])));
  await open('#/book/p');
  ok('book page: header has cover, title, author, format, status and progress', !!$('.dhead .cover') && $('.dhead h1').textContent === 'Pageone' && txt().includes('Au Thor') && $('.statusline').textContent.includes('Reading') && $('.statusline').textContent.includes('Paperback') && !!$('.dhead .meter') && txt().includes('(40%)'), txt());
  ok('book page: details above a folded log', txt().includes('Fantasy') && txt().includes('Library') && txt().includes('Saga #2') && !$('details.log').open && !!($('.facts').compareDocumentPosition($('details.log')) & 4) && $('details.log summary').textContent === 'Log · 2 entries', $('details.log summary').textContent);
  ok('book page: Edit book sits with the details', $('a[href="#/edit/p"]').textContent === 'Edit book' && !!($('.facts').compareDocumentPosition($('a[href="#/edit/p"]')) & 4));
  const acts = () => $$('.actions2 button').map((e) => e.textContent).join();
  ok('actions: reading', acts() === 'Finish,Pause', acts());
  await go('#/book/z'); ok('actions: paused', acts() === 'Resume', acts());
  await go('#/book/q'); ok('actions: DNF', acts() === 'Resume', acts());
  await go('#/book/r'); ok('actions: read', acts() === '' && !$('[data-act=finish]'), acts());
  await go('#/book/p');
  ok('log opens while a row is edited', (await click('tr[data-date="' + yest + '"] button.cell'), $('details.log').open && !!$('form[data-act=edit-day-save]')));
  await click('[data-act=edit-day-cancel]');
  ok('log stays open once the reader opened it, then folds on a new page', $('details.log').open); await go('#/book/r'); ok('log folded on another book', !$('details.log').open);
  // dates
  await go('#/book/p');
  ok('start: first logged day by default', $('.bdates').textContent.includes('Started') && $('.bdates').textContent.includes(new Date(d3 + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })));
  await click('[data-act=date-edit][data-field=start]');
  let df = $('form[data-act=date-save]'); df.on.value = yest; df.requestSubmit(); await tick();
  ok('start: after the first logged day refused', $('form[data-act=date-save] .msg').textContent.includes('first logged day') && store().books[0].startedOn === null);
  df = $('form[data-act=date-save]'); df.on.value = L.addDays(d3, -1); df.requestSubmit(); await tick();
  ok('start: can be changed to an earlier day', store().books[0].startedOn === L.addDays(d3, -1) && !$('form[data-act=date-save]'));
  await click('[data-act=date-edit][data-field=start]'); df = $('form[data-act=date-save]'); df.on.value = L.addDays(today, 1); df.requestSubmit(); await tick();
  ok('start: future date refused', !!$('form[data-act=date-save] .msg').textContent && store().books[0].startedOn === L.addDays(d3, -1));
  await go('#/book/r');
  ok('finish: read book shows Started and Finished', $('.bdates').textContent.includes('Started') && $('.bdates').textContent.includes('Finished'));
  await click('[data-act=date-edit][data-field=finish]'); df = $('form[data-act=date-save]'); df.on.value = L.addDays(d3, -1); df.requestSubmit(); await tick();
  ok('finish: before Started refused', $('form[data-act=date-save] .msg').textContent.includes('before Started') && store().books[1].finishedOn === yest);
  df = $('form[data-act=date-save]'); df.on.value = d2; df.requestSubmit(); await tick();
  ok('finish: before the last logged day refused', $('form[data-act=date-save] .msg').textContent === 'Finished cannot be before the last logged day.' && store().books[1].finishedOn === yest);
  df = $('form[data-act=date-save]'); df.on.value = today; df.requestSubmit(); await tick();
  ok('finish: changed, the shelf files the book under it', store().books[1].finishedOn === today);
  await go('#/shelf'); const readone = $$('.grid a').find((a) => a.querySelector('.cap b')?.textContent === 'Readone');
  ok('finish: shelf shows the new date', readone.querySelector('.meta').textContent.includes(new Date(today + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })), readone.querySelector('.meta').textContent);
  // quarter stars on the page
  await go('#/book/r');
  ok('rating control: five stars and three quarter buttons, 44px targets', $$('.myrating [data-n]').length === 5 && $$('.myrating [data-q]').length === 3 && $$('.myrating button').every((e) => e.getBoundingClientRect().height >= 44 && e.getBoundingClientRect().width >= 44 && W().getComputedStyle(e).touchAction === 'manipulation'));
  await click('.myrating [data-n="4"]'); await click('.myrating [data-q="1"]');
  ok('rating: 4 stars then +¼ is 4.25', store().books[1].rating === 4.25 && $('.myrating .ratenum').textContent === '4.25 stars');
  ok('rating: star fills are 1,1,1,1,.25', $$('.myrating [data-n] i').map((i) => i.style.getPropertyValue('--f').trim()).join() === '1,1,1,1,0.25', $$('.myrating [data-n] i').map((i) => i.style.getPropertyValue('--f')).join());
  await click('.myrating [data-q="3"]');
  ok('rating: +¾ refines the same whole star', store().books[1].rating === 4.75);
  await go('#/shelf');
  ok('shelf shows partial stars', $('.grid .stars').getAttribute('aria-label') === '4.75 stars' && $$('.grid .stars i').length === 5 && $$('.grid .stars i')[4].style.getPropertyValue('--f').trim() === '0.75');
  // note
  await go('#/book/r');
  ok('note: textarea on a read book, none on a reading book', !!$('textarea#note') && parseFloat(W().getComputedStyle($('textarea#note')).fontSize) >= 16);
  const ta = $('textarea#note'); ta.value = 'The well chapter stayed with me'; ta.dispatchEvent(new Event('change', { bubbles: true })); await tick();
  ok('note: saved on blur and shown under the rating', store().books[1].note === 'The well chapter stayed with me' && !!($('.myrating .ratenum').compareDocumentPosition($('textarea#note')) & 4));
  await go('#/book/p'); ok('note: not offered on a reading book', !$('textarea#note'));
  await go('#/book/r'); ok('note: still there after a reload of the page', $('textarea#note').value === 'The well chapter stayed with me');
  ok('note and rating survive export and import', (() => { const copy = JSON.parse(JSON.stringify(store())); return L.validateBlob(copy) === null && copy.books[1].note === 'The well chapter stayed with me' && copy.books[1].rating === 4.75; })());
  // recap: quarter stars and a note
  localStorage.setItem('reading-tracker', JSON.stringify(v2([{ id: 'p', title: 'Pageone', totalPages: 300, createdOn: L.addDays(today, -9) }], [{ bookId: 'p', date: yest, page: 300 }])));
  await open('#/book/p'); await click('[data-act=finish]'); await click('[data-act=recap-next]'); await click('[data-act=recap-next]');
  await click('[data-act=recap-rate][data-n="4"]'); await click('[data-act=recap-rate][data-q="1"]');
  const rn = rc().querySelector('textarea'); rn.value = 'Slow start'; rn.dispatchEvent(new Event('input', { bubbles: true }));
  await click('[data-act=recap-rate][data-q="1"]'); await click('[data-act=recap-rate][data-q="1"]'); await click('[data-act=recap-rate][data-q="1"]');
  ok('recap: +¼ pressed again drops back, note survives re-render', rc().querySelector('textarea').value === 'Slow start');
  await click('[data-act=recap-rate][data-q="1"]');
  await click('[data-act=recap-done]');
  ok('recap: 4 stars + ¼ and the note are saved', store().books[0].rating === 4.25 && store().books[0].note === 'Slow start' && store().books[0].status === 'finished', JSON.stringify(store().books[0]));
  await go('#/shelf'); ok('recap: shelf shows four and a quarter stars', $('.grid .stars').getAttribute('aria-label') === '4.25 stars');
}
