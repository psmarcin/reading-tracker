import { L, ok, tick, D, W, open as openPage, store, $, click, today, yest, v2, until } from './helpers.js';

// --- sync-pull: a newer copy from another device comes in; uploads name their version; both changed keeps both ---
export default async function () {
  const SK = 'reading-tracker-sync', ADDR = 'https://sync.example', code = L.makeCode(), k = await L.deriveSync(code);
  // fake versioned Worker for one id: ETag on reads and writes, 412 on a stale If-Match, 304 on a current If-None-Match
  const srv = { ver: 0, bytes: null, log: [] };
  const R = (body, init) => new (W().Response)(body, init); // the app window's Response, current page
  const fake = async (url, init = {}) => {
    const method = init.method || 'GET', h = init.headers || {};
    srv.log.push({ method, ifMatch: h['If-Match'], ifNone: h['If-None-Match'] });
    if (!String(url).startsWith(ADDR + '/v/' + k.id)) throw new TypeError('unknown');
    const tag = '"' + srv.ver + '"';
    if (method === 'PUT') {
      if (h['If-Match'] && h['If-Match'] !== tag) return R('changed', { status: 412, headers: { ETag: tag } });
      srv.bytes = new Uint8Array(await R(init.body).arrayBuffer()); srv.ver++;
      return R('ok', { headers: { ETag: '"' + srv.ver + '"' } });
    }
    if (!srv.bytes) return R('no', { status: 404 });
    if (h['If-None-Match'] === tag) return R(null, { status: 304, headers: { ETag: tag } });
    return R(srv.bytes.slice(0), { headers: { ETag: tag } });
  };
  const open = async (h) => { await openPage(h); W().fetch = fake; }; // the app pulls about 1 s after it opens
  const book = { id: 'P1', title: 'Pull book', author: 'A', totalPages: 300, createdOn: L.addDays(today, -9) };
  const other = async (entries) => { srv.bytes = new Uint8Array(await L.encryptText(k.key, JSON.stringify(v2([book], entries)))); srv.ver++; }; // another device uploads
  const sync = () => JSON.parse(localStorage.getItem(SK));
  const visible = (hidden) => { Object.defineProperty(D(), 'hidden', { value: hidden, configurable: true }); D().dispatchEvent(new Event('visibilitychange')); };
  const puts = () => srv.log.filter((r) => r.method === 'PUT');

  // this device matched version 1; the other device then uploaded version 2 with today's reading
  const mine = [{ bookId: 'P1', date: yest, page: 60 }];
  await other(mine);
  localStorage.setItem('reading-tracker', JSON.stringify(v2([book], mine)));
  localStorage.setItem(SK, JSON.stringify({ server: ADDR, code, lastOk: null, dirty: false, error: null, ver: '"1"' }));
  await other([...mine, { bookId: 'P1', date: today, page: 90 }]);
  await open('#/');
  await until(() => store().entries.length === 2);
  ok('sync-pull: opening the app takes the newer copy from the other device', store().entries.some((e) => e.date === today && e.page === 90), JSON.stringify(store().entries));
  ok('sync-pull: the pull asked for anything newer than version 1', srv.log.some((r) => r.method === 'GET' && r.ifNone === '"1"'), JSON.stringify(srv.log));
  ok('sync-pull: after the pull this device matches version 2, with nothing to upload', sync().ver === '"2"' && !sync().dirty && puts().length === 0, JSON.stringify(sync()));
  ok('sync-pull: the screen shows the pulled reading', D().getElementById('app').textContent.includes('Pull book'));

  // nothing new: a 304 changes nothing
  const before = localStorage.getItem('reading-tracker'), n = srv.log.length;
  visible(false); await until(() => srv.log.length > n); await tick(100);
  ok('sync-pull: back to the app with nothing new leaves the data alone', srv.log.at(-1).ifNone === '"2"' && localStorage.getItem('reading-tracker') === before);

  // an upload names the version it started from
  await open('#/settings');
  const goal = async (v) => { const i = $('input[name=goal-pages]'); i.value = String(v); i.dispatchEvent(new Event('change', { bubbles: true })); await tick(); };
  await goal(12); visible(true);
  await until(() => puts().length === 1 && sync().ver === '"3"');
  ok('sync-pull: an upload names the version it started from and records the new one', puts()[0].ifMatch === '"2"' && sync().ver === '"3"' && !sync().dirty, JSON.stringify(puts()) + ' ' + JSON.stringify(sync()));

  // both changed: the other device uploads, then this one saves; nothing is overwritten
  await other([...mine, { bookId: 'P1', date: today, page: 120 }]);
  const serverBytes = srv.bytes;
  await goal(13); visible(true);
  await until(() => sync().conflict);
  ok('sync-pull: a stale upload is refused and the server copy stays', puts().at(-1).ifMatch === '"3"' && srv.bytes === serverBytes && srv.ver === 4, srv.ver);
  ok('sync-pull: this device keeps its change and stops syncing', store().settings.goals.at(-1).pages === 13 && sync().conflict && sync().dirty, JSON.stringify(sync()));
  ok('sync-pull: Settings says both changed and nothing was overwritten', $('#sync-status').textContent.includes('both changed') && $('#sync-status').className === 'msg', $('#sync-status').textContent);
  const m = srv.log.length; visible(false); await tick(300);
  ok('sync-pull: while the copies differ nothing is pulled or uploaded', srv.log.length === m && store().settings.goals.at(-1).pages === 13);

  // a newer copy waits while a sheet is open
  localStorage.setItem(SK, JSON.stringify({ server: ADDR, code, lastOk: null, dirty: false, error: null, ver: '"4"' }));
  localStorage.setItem('reading-tracker', JSON.stringify(v2([book], mine)));
  await open('#/');
  await tick(1300);
  await click('nav .fab');
  await other([...mine, { bookId: 'P1', date: today, page: 150 }]);
  visible(false); await tick(400);
  ok('sync-pull: a newer copy waits while the log sheet is open', store().entries.length === 1 && sync().ver === '"4"', JSON.stringify(store().entries));
  D().getElementById('log').close();
  visible(false);
  await until(() => store().entries.length === 2);
  ok('sync-pull: it comes in once the sheet is closed', store().entries.some((e) => e.page === 150) && sync().ver === '"5"', JSON.stringify(sync()));

  // linking another device remembers the version it got
  localStorage.removeItem(SK);
  await open('#/settings');
  $('#sync-restore').value = L.syncKey(ADDR, code);
  await click('[data-act=sync-restore]');
  await until(() => sync()?.ver);
  ok('sync-pull: Link this device keeps the version it linked to', sync().ver === '"5"' && !sync().dirty && $('#sync-msg').textContent.includes('Linked'), JSON.stringify(sync()) + ' ' + $('#sync-msg').textContent);
}
