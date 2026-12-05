import { L, ok, tick, D, W, open as openPage, store, $, today, yest, v2, until } from './helpers.js';

// --- pull-refresh: on Today, pulling down from the top syncs now and says what happened ---
export default async function () {
  const SK = 'reading-tracker-sync', ADDR = 'https://sync.example', code = L.makeCode(), k = await L.deriveSync(code);
  const srv = { ver: 0, bytes: null, log: [], down: false };
  const R = (body, init) => new (W().Response)(body, init);
  const fake = async (url, init = {}) => {
    const method = init.method || 'GET', h = init.headers || {};
    srv.log.push({ method, ifMatch: h['If-Match'], ifNone: h['If-None-Match'] });
    if (srv.down) throw new TypeError('offline');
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
  const book = { id: 'R1', title: 'Refresh book', author: 'A', totalPages: 300, createdOn: L.addDays(today, -9) };
  const other = async (entries) => { srv.bytes = new Uint8Array(await L.encryptText(k.key, JSON.stringify(v2([book], entries)))); srv.ver++; };
  const mine = [{ bookId: 'R1', date: yest, page: 60 }];
  await other(mine);
  localStorage.setItem('reading-tracker', JSON.stringify(v2([book], mine)));
  localStorage.setItem(SK, JSON.stringify({ server: ADDR, code, lastOk: null, dirty: false, error: null, ver: '"1"' }));
  await openPage('#/');
  W().fetch = fake;
  await tick(1400); // the automatic pull on open has run (nothing new)
  const P = await W().eval("import('/js/refresh.js')"), ptr = D().getElementById('ptr'), toastText = () => (D().getElementById('toast').hidden ? '' : D().querySelector('#toast span').textContent);
  ok('pull-refresh: Today can be pulled while sync is on', P.canPull());

  P.drag(40);
  ok('pull-refresh: a short pull shows the ring, not ready yet', !ptr.hidden && !ptr.classList.contains('ready'));
  const n = srv.log.length; await P.release(); await tick(50);
  ok('pull-refresh: letting go of a short pull does nothing', ptr.hidden && srv.log.length === n);

  await other([...mine, { bookId: 'R1', date: today, page: 95 }]); // the other device logged today
  P.drag(90);
  ok('pull-refresh: a long pull is ready', ptr.classList.contains('ready'));
  const done = P.release();
  ok('pull-refresh: the ring spins while syncing', ptr.classList.contains('spin'));
  await done;
  ok('pull-refresh: it brings in the other device\'s reading and says so', store().entries.some((e) => e.page === 95) && toastText() === 'Updated from your other device.' && ptr.hidden, toastText());

  P.drag(90); await P.release();
  ok('pull-refresh: nothing new says Up to date', toastText() === 'Up to date.', toastText());

  // a change waiting here is sent first
  const d = store(); d.settings.goals[0].pages = 14; localStorage.setItem('reading-tracker', JSON.stringify(d));
  const st = JSON.parse(localStorage.getItem(SK)); localStorage.setItem(SK, JSON.stringify({ ...st, dirty: true }));
  const puts = srv.log.filter((r) => r.method === 'PUT').length;
  P.drag(90); await P.release();
  ok('pull-refresh: a waiting change is uploaded before looking for news', srv.log.filter((r) => r.method === 'PUT').length === puts + 1 && toastText() === 'Up to date.', toastText());

  srv.down = true;
  P.drag(90); await P.release();
  ok('pull-refresh: an unreachable server says so', toastText() === 'Could not reach the server.', toastText());
  srv.down = false;

  W().location.hash = '#/shelf'; await tick();
  ok('pull-refresh: other tabs are not pulled', !P.canPull());
  W().location.hash = '#/'; await tick();
  localStorage.removeItem(SK);
  ok('pull-refresh: with sync off there is nothing to pull', !P.canPull());
}
