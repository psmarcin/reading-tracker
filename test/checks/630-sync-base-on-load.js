import { L, ok, W, open as openPage, store, today, yest, v2, until } from './helpers.js';

// --- sync-base-on-load: a long unused device that saves while opening must not undo what the other device did ---
export default async function () {
  const SK = 'reading-tracker-sync', BASE = 'reading-tracker-sync-base', ADDR = 'https://sync.example', code = L.makeCode(), k = await L.deriveSync(code);
  const srv = { ver: 0, bytes: null, log: [] };
  const R = (body, init) => new (W().Response)(body, init);
  const fake = async (url, init = {}) => {
    const method = init.method || 'GET', h = init.headers || {};
    srv.log.push({ method, ifMatch: h['If-Match'] });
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
  const day = (n) => L.addDays(today, n);
  // the audiobook as the computer last saw it (reading) and as the phone has it now (finished, rated)
  const audio = { id: 'AU', title: 'Long audiobook', format: 'audio', totalPages: 339, createdOn: day(-14), startedOn: day(-14), statusLog: [{ status: 'reading', on: day(-14) }] };
  const finished = { ...audio, status: 'finished', finishedOn: yest, rating: 4, statusLog: [...audio.statusLog, { status: 'finished', on: yest }] };
  // a cover photo still inline (from before photos moved to IndexedDB): moving it saves while the app opens
  const photo = { id: 'PH', title: 'Book with a photo', totalPages: 200, createdOn: day(-20), cover: 'data:image/png;base64,iVBORw0KGgo=' };
  const old = [{ bookId: 'AU', date: day(-14), page: 62 }, { bookId: 'AU', date: day(-9), page: 202 }];
  const all = [...old, { bookId: 'AU', date: yest, page: 339 }];
  const stale = v2([audio, photo], old), phone = v2([finished, photo], all);
  const result = () => store().books.find((b) => b.id === 'AU');

  // linked before merges existed, version known, nothing waiting, no base; opening saves (the photo moves)
  await put(stale);
  await put(phone);
  localStorage.setItem('reading-tracker', JSON.stringify(stale));
  localStorage.setItem(SK, JSON.stringify({ server: ADDR, code, lastOk: null, dirty: false, error: null, ver: '"1"' }));
  localStorage.removeItem(BASE);
  await open('#/');
  await until(() => srv.ver === 3 && !sync().dirty);
  ok('sync-base-on-load: the phone\'s finished audiobook stays finished, rating kept', result()?.status === 'finished' && result()?.rating === 4, JSON.stringify(result()));
  ok('sync-base-on-load: opening stored the base before saving', JSON.parse(localStorage.getItem(BASE) || 'null')?.books?.some((b) => b.id === 'AU'));
  ok('sync-base-on-load: the photo stays', (await onServer()).books.find((b) => b.id === 'PH')?.cover?.startsWith('data:image/png'));
  ok('sync-base-on-load: the server holds the merged copy', (await onServer()).books.find((b) => b.id === 'AU')?.status === 'finished' && srv.ver === 3, JSON.stringify(srv.log));

  // linked before versions existed: no version, a change waiting, no base. It merges instead of replacing the server copy
  srv.ver = 0; srv.bytes = null; srv.log = [];
  await put(phone);
  localStorage.setItem('reading-tracker', JSON.stringify(v2([audio], old)));
  localStorage.setItem(SK, JSON.stringify({ server: ADDR, code, lastOk: null, dirty: true, error: null }));
  localStorage.removeItem(BASE);
  await open('#/');
  await until(() => srv.ver === 2 && !sync().dirty);
  const puts = srv.log.filter((r) => r.method === 'PUT');
  ok('sync-base-on-load: no blind upload over the server copy', puts.length === 1 && puts[0].ifMatch === '"1"', JSON.stringify(srv.log));
  ok('sync-base-on-load: without a base the server copy wins a tie', result()?.status === 'finished' && result()?.rating === 4 && (await onServer()).books[0].status === 'finished', JSON.stringify(result()));
  ok('sync-base-on-load: entries from both sides are kept', store().entries.filter((e) => e.bookId === 'AU').length === 3);
}
