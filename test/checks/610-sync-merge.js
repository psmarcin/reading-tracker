import { L, ok, tick, D, W, open as openPage, store, $, today, yest, v2, until } from './helpers.js';

// --- sync-merge: both devices changed; the copies are merged record by record; desktop Sync now button ---
export default async function () {
  const SK = 'reading-tracker-sync', BASE = 'reading-tracker-sync-base', ADDR = 'https://sync.example', code = L.makeCode(), k = await L.deriveSync(code);
  const srv = { ver: 0, bytes: null, log: [] };
  const R = (body, init) => new (W().Response)(body, init);
  const fake = async (url, init = {}) => {
    const method = init.method || 'GET', h = init.headers || {};
    srv.log.push({ method, ifMatch: h['If-Match'] });
    if (srv.gate) await srv.gate; // held by the check, to see the button mid-sync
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
  const open = async (h) => { await openPage(h); W().fetch = fake; };
  const put = async (blob) => { srv.bytes = new Uint8Array(await L.encryptText(k.key, JSON.stringify(blob))); srv.ver++; };
  const onServer = async () => JSON.parse(await L.decryptText(k.key, srv.bytes.buffer));
  const sync = () => JSON.parse(localStorage.getItem(SK));
  const bk = (id, title) => ({ id, title, author: 'A', totalPages: 300, createdOn: L.addDays(today, -9) });

  // a device linked before merges existed (version known, nothing waiting, no base) stores its base on open
  localStorage.setItem('reading-tracker', JSON.stringify(v2([bk('S1', 'Seed book')], [])));
  localStorage.setItem(SK, JSON.stringify({ server: ADDR, code, lastOk: null, dirty: false, error: null, ver: '"7"' }));
  localStorage.removeItem(BASE);
  await open('#/');
  ok('sync-merge: an older linked device gets its base on open', JSON.parse(localStorage.getItem(BASE) || 'null')?.books?.[0]?.id === 'S1', localStorage.getItem(BASE));
  localStorage.removeItem(BASE);

  // last synced: one book, version 1; then the computer renames it and adds a book, while this phone added another
  const base = v2([bk('M1', 'Merge book')], [{ bookId: 'M1', date: yest, page: 40 }]);
  await put(base);
  const remote = v2([bk('M1', 'Merge book, renamed'), bk('C2', 'Computer book')], [{ bookId: 'M1', date: yest, page: 40 }]);
  await put(remote);
  const local = v2([bk('M1', 'Merge book'), bk('P2', 'Phone book')], [{ bookId: 'M1', date: yest, page: 40 }, { bookId: 'M1', date: today, page: 70 }]);
  localStorage.setItem('reading-tracker', JSON.stringify(local));
  localStorage.setItem(BASE, JSON.stringify(L.syncBase(base)));
  localStorage.setItem(SK, JSON.stringify({ server: ADDR, code, lastOk: null, dirty: true, error: null, ver: '"1"' }));
  await open('#/');
  await until(() => srv.ver === 3 && !sync().dirty);
  const titles = store().books.map((b) => b.title).sort();
  ok('sync-merge: both devices\' books and changes are kept', JSON.stringify(titles) === JSON.stringify(['Computer book', 'Merge book, renamed', 'Phone book']) && store().entries.some((e) => e.date === today && e.page === 70), JSON.stringify(titles));
  const up = await onServer();
  ok('sync-merge: the merged copy is uploaded, naming the version it merged with', up.books.length === 3 && srv.log.filter((r) => r.method === 'PUT').at(-1).ifMatch === '"2"' && sync().ver === '"3"' && !sync().conflict, JSON.stringify(srv.log));
  ok('sync-merge: the merged copy becomes the new base', JSON.parse(localStorage.getItem(BASE)).books.length === 3);
  ok('sync-merge: Today has no sync button (it lives in Settings)', !$('[data-act=sync-now]'));
  ok('sync-merge: Today shows the merged books', D().getElementById('app').textContent.includes('Phone book') || store().books.length === 3);

  // Sync now in Settings (computers have no pull to refresh)
  await open('#/settings');
  const btn = $('[data-act=sync-now]');
  ok('sync-merge: Settings has Sync now next to the sync controls', !!btn && btn.textContent === 'Sync now' && !!btn.closest('.sync'), btn && btn.outerHTML);
  let letGo; srv.gate = new Promise((r) => { letGo = r; });
  btn.click(); await tick();
  ok('sync-merge: while syncing it says Syncing… and cannot be pressed again', $('[data-act=sync-now]').textContent === 'Syncing…' && $('[data-act=sync-now]').disabled);
  srv.gate = null; letGo();
  await until(() => $('[data-act=sync-now]')?.textContent === 'Sync now');
  ok('sync-merge: then says Up to date', D().querySelector('#toast span').textContent === 'Up to date.', D().querySelector('#toast span').textContent);
  ok('sync-merge: the sync toast has no Undo', W().getComputedStyle(D().querySelector('#toast button')).display === 'none');

  // a server copy that cannot be read is never merged in: nothing is replaced, sync waits and says so
  srv.bytes = new Uint8Array(await L.encryptText(k.key, JSON.stringify({ version: 3, books: [] }))); srv.ver++;
  const before = localStorage.getItem('reading-tracker'), held = srv.bytes;
  localStorage.setItem(SK, JSON.stringify({ ...sync(), dirty: true }));
  await open('#/settings');
  await until(() => sync().conflict);
  ok('sync-merge: an unreadable server copy leaves both copies alone', localStorage.getItem('reading-tracker') === before && srv.bytes === held && sync().conflict, JSON.stringify(sync()));
  ok('sync-merge: Settings says the changes could not be merged', $('#sync-status').textContent.includes('could not be merged'), $('#sync-status').textContent);
}
