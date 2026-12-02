import { L, ok, tick, D, W, open, txt, go, store, $, $$, toast, click, fill, yest, d2, d3, v2 } from './helpers.js';

export default async function () {
// --- quality fixes: sync timeout, background upload, pause after a reset, undo for a deleted day, escaped ids, Back from the log ---
  const SK = 'reading-tracker-sync', ADDR = 'https://sync.example', CODE = L.makeCode();
  const syncOn = (extra = {}) => localStorage.setItem(SK, JSON.stringify({ server: ADDR, code: CODE, lastOk: null, dirty: false, error: null, ...extra }));
  const seedQ = (books, entries) => localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries)));
  const bq = (id, title, extra = {}) => ({ id, title, author: 'A', totalPages: 300, createdOn: d3, startedOn: d3, ...extra });
  const stub = (fn) => { const log = []; W().fetch = async (url, init = {}) => { log.push({ url: String(url), method: init.method || 'GET', signal: init.signal }); return fn(url, init); }; return log; };
  const ok200 = () => new (W().Response)('ok');
  const hidden = async (on) => { Object.defineProperty(D(), 'hidden', { value: on, configurable: true }); D().dispatchEvent(new Event('visibilitychange')); await tick(300); };

  // timeout: both requests carry a 30 s signal; a hung server ends as a failed upload and the next upload goes out
  seedQ([bq('Q1', 'Quick')], []); syncOn({ dirty: true }); await open('#/settings');
  const asked = []; const realTimeout = W().AbortSignal.timeout.bind(W().AbortSignal);
  W().AbortSignal.timeout = (ms) => { asked.push(ms); return realTimeout(300); }; // the test waits 0.3 s, not 30
  let hang = true;
  const log1 = stub((url, init) => hang ? new Promise((_, rej) => init.signal.addEventListener('abort', () => rej(new DOMException('t', 'TimeoutError')))) : ok200());
  await hidden(true); await tick(800);
  ok('quality: an upload asks for a 30 second limit and a hung server ends as failed uploads', asked[0] === 30000 && JSON.parse(localStorage.getItem(SK)).dirty === true && txt().includes('Uploads are failing'), asked + ' ' + txt());
  hang = false; await hidden(false); await hidden(true);
  ok('quality: after a timeout the next upload goes out', log1.length >= 2 && JSON.parse(localStorage.getItem(SK)).dirty === false, log1.length + ' ' + localStorage.getItem(SK));

  // going to the background sends a waiting change at once, not after 10 s
  seedQ([bq('Q1', 'Quick')], []); syncOn(); await open('#/settings');
  const log2 = stub(ok200);
  const g = $('input[name=goal-pages]'); g.value = '11'; g.dispatchEvent(new Event('change', { bubbles: true })); await tick(100);
  ok('quality: nothing is sent yet while the app stays open', log2.length === 0 && JSON.parse(localStorage.getItem(SK)).dirty === true);
  await hidden(true);
  ok('quality: hiding the app uploads the waiting change at once', log2.filter((r) => r.method === 'PUT').length === 1 && JSON.parse(localStorage.getItem(SK)).dirty === false, log2.length + ' ' + localStorage.getItem(SK));
  await hidden(false);

  // unreadable data with sync on: sync pauses, nothing uploads, Settings says so, Resume uploads
  const aside = () => Object.keys(localStorage).filter((k) => k.startsWith('reading-tracker-unreadable-'));
  for (const k of aside()) localStorage.removeItem(k);
  localStorage.setItem('reading-tracker', JSON.stringify({ version: 1, books: [], entries: [] })); syncOn({ lastOk: new Date().toISOString() });
  await open('#/settings'); const log3 = stub(ok200);
  ok('quality: a reset with sync on sets the paused flag', JSON.parse(localStorage.getItem(SK)).paused === true && aside().length === 1, localStorage.getItem(SK));
  ok('quality: Settings says sync is paused and offers Resume and Restore', txt().includes('Sync is paused: the data on this phone was reset') && !!$('[data-act=sync-resume]') && !!$('[data-act=sync-restore]'), txt());
  await go('#/add'); { const fm = $('form[data-act=add]'); fill(fm, { title: 'After reset', author: 'A', totalPages: '200' }); fm.requestSubmit(); await tick(200); }
  await hidden(true); await tick(300);
  ok('quality: while paused a change and going to the background upload nothing', store().books.length === 1 && log3.length === 0, store().books.length + ' ' + log3.length);
  await hidden(false); await go('#/settings');
  await click('[data-act=sync-resume]'); await tick(300);
  ok('quality: Resume sync uploads what is here and clears the pause', log3.filter((r) => r.method === 'PUT').length === 1 && !JSON.parse(localStorage.getItem(SK)).paused && !txt().includes('Sync is paused'), log3.length + ' ' + localStorage.getItem(SK));
  for (const k of aside()) localStorage.removeItem(k);
  localStorage.setItem('reading-tracker', JSON.stringify({ version: 1, books: [], entries: [] })); localStorage.removeItem(SK); await open('#/');
  ok('quality: a reset with sync off creates no sync state', !localStorage.getItem(SK));
  for (const k of aside()) localStorage.removeItem(k);
  localStorage.removeItem(SK);

  // deleting a day from the book page can be undone
  seedQ([bq('Q2', 'Undo me')], [{ bookId: 'Q2', date: d2, page: 40 }, { bookId: 'Q2', date: yest, page: 90 }]); await open('#/book/Q2');
  D().querySelector('details.log').open = true; const before = JSON.stringify(store().entries);
  await click('[data-act=del-entry][data-date="' + yest + '"]');
  ok('quality: deleting a day shows an Undo toast', store().entries.length === 1 && !toast().hidden && !toast().querySelector('button').hidden && toast().textContent.includes('Deleted'), toast().textContent);
  await click('[data-act=undo]');
  ok('quality: Undo brings the deleted day back', JSON.stringify(store().entries) === before && toast().hidden, JSON.stringify(store().entries));

  // an imported id with quotes and markup stays inert text
  const evil = 'x" onfocus="window.__pwn=1" data-x="<b>';
  seedQ([bq(evil, 'Evil id')], [{ bookId: evil, date: yest, page: 50 }]);
  for (const h of ['#/', '#/shelf', '#/log', '#/stats']) {
    await open(h); const ids = $$('[data-id]').map((e) => e.dataset.id);
    ok('quality: the odd id renders as plain text on ' + h, !$('[onfocus]') && !$('[data-x]') && ids.every((i) => i === evil), ids.join('|'));
  }
  await open('#/shelf'); const lnk = $$('a[href^="#/book/"]')[0]; ok('quality: the shelf link carries the whole id', !lnk || decodeURIComponent(lnk.getAttribute('href')).includes(evil) || lnk.getAttribute('href') === '#/book/' + evil, lnk?.getAttribute('href'));
  await open('#/book/' + encodeURIComponent(evil)); await tick(100);
  ok('quality: the odd id book page renders without injected attributes', !$('[onfocus]') && !$('[data-x]'), D().body.innerHTML.slice(0, 200));

  // Back from the Reading log uses the previous in-app screen
  seedQ([bq('Q3', 'Logged')], [{ bookId: 'Q3', date: yest, page: 50 }]); await open('#/settings'); await go('#/log'); await click('[data-act=log-back]'); await tick(150);
  ok('quality: Back from the log returns to the screen it was opened from', W().location.hash === '#/settings', W().location.hash);
  await open('#/log'); await click('[data-act=log-back]'); await tick(150);
  ok('quality: Back from a log opened directly goes to Stats', W().location.hash === '#/stats', W().location.hash);
}
