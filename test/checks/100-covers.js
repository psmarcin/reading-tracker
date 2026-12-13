import { L, ok, tick, W, open, go, $, $$, store, click, v2, imp, until, idbAll, idbClear, jpeg, exported, photo, choose } from './helpers.js';
import * as Covers from '../../js/covers.js';

export default async function () {
  // --- covers-idb: photos live in IndexedDB, the blob keeps a marker ---
  const mk = (id, title, cover) => ({ id, title, author: 'A. Writer', totalPages: 300, createdOn: '2025-01-01', status: 'reading', cover });
  const red = jpeg('#c33'), blue = jpeg('#39c');
  await idbClear();

  // an old blob with inline covers migrates on load and still shows the photo
  localStorage.setItem('reading-tracker', JSON.stringify(v2([mk('c1', 'Photo One', red), mk('c2', 'Photo Two', blue), mk('c3', 'No Photo', null)], [])));
  await open('#/');
  ok('covers: inline covers moved, the blob holds only the marker', store().books[0].cover === 'idb' && store().books[1].cover === 'idb' && store().books[2].cover === null && !L.validateBlob(store()));
  const stored = await idbAll();
  ok('covers: the photos are in the cover store, unchanged', stored.c1 === red && stored.c2 === blue && !('c3' in stored), Object.keys(stored).join());
  const shown = (t) => $$('button.book').find((b) => b.textContent.includes(t))?.querySelector('.cover img')?.getAttribute('src');
  ok('covers: the photos still show after migration, the other book keeps its generated cover', shown('Photo One') === red && shown('Photo Two') === blue && !$$('button.book').find((b) => b.textContent.includes('No Photo')).querySelector('img'));
  await go('#/book/c1'); ok('covers: shown on the book page', $('.dhead .cover img')?.getAttribute('src') === red);
  await open('#/');
  ok('covers: a second start changes nothing', store().books[0].cover === 'idb' && shown('Photo One') === red);

  // a marker without a stored photo falls back to the generated cover
  await idbClear();
  await open('#/');
  ok('covers: a missing photo falls back to the generated cover', !shown('Photo One') && !!$$('button.book').find((b) => b.textContent.includes('Photo One')).querySelector('.cover') && store().books[0].cover === 'idb');

  // export carries the photo inline; the stored blob keeps the marker
  const photoPut = async (id, url) => { await Covers.init([]); await Covers.put(id, url); };
  await photoPut('c1', red); await photoPut('c2', blue);
  await open('#/settings');
  const exp = JSON.parse(await exported());
  ok('covers: export holds the inline data URLs and is a valid file', exp.books[0].cover === red && exp.books[1].cover === blue && exp.books[2].cover === null && !L.validateBlob(exp));
  ok('covers: exporting leaves the stored blob on the marker', store().books[0].cover === 'idb');

  // import of an export with covers shows them and moves them to the cover store (old photos of other books are dropped)
  await idbClear(); await Covers.init([]); await Covers.put('gone', red);
  localStorage.setItem('reading-tracker', JSON.stringify(v2([], [])));
  await open('#/settings');
  await imp(JSON.stringify(exp));
  ok('covers: import moves inline covers to the cover store', $('#backup-msg').textContent === 'Imported.' && store().books[0].cover === 'idb' && store().books[1].cover === 'idb', $('#backup-msg').textContent);
  const afterImp = await idbAll();
  ok('covers: imported photos stored, leftovers of books that are gone removed', afterImp.c1 === red && afterImp.c2 === blue && !('gone' in afterImp), Object.keys(afterImp).join());
  await go('#/'); ok('covers: imported photos show', shown('Photo One') === red && shown('Photo Two') === blue);
  // an export never holds a marker; one in a file is not trusted
  await open('#/settings');
  await imp(JSON.stringify(v2([mk('c9', 'Marked', 'idb')], [])));
  ok('covers: a marker inside an imported file becomes no cover', store().books[0].cover === null);

  // delete book removes the cover entry
  await imp(JSON.stringify(exp));
  await go('#/book/c1'); await click('[data-act=del-book]');
  ok('covers: delete book removes its cover entry', await until(async () => !('c1' in (await idbAll()))) && 'c2' in (await idbAll()) && store().books.length === 2);

  // a failing cover store keeps the photo inline: on save of a new photo ...
  await open('#/edit/c2');
  W().IDBObjectStore.prototype.put = function () { throw new Error('storage full'); };
  await choose(await photo(300, 450));
  await until(() => $('#cover-prev img')?.getAttribute('src') !== blue); // the form already showed the old photo
  $('form[data-act=edit]').requestSubmit();
  await until(() => store().books.find((b) => b.id === 'c2').cover?.startsWith('data:'));
  ok('covers: when the cover store fails the new photo stays inline in the blob and shows', store().books.find((b) => b.id === 'c2').cover.startsWith('data:image/jpeg') && !!$('.dhead .cover img'), String(store().books.find((b) => b.id === 'c2').cover).slice(0, 30) + ' ' + W().location.hash + ' ' + !!$('.dhead .cover img'));
  ok('covers: the old stored photo is untouched by the failed write', (await idbAll()).c2 === blue);

  // ... and on load, with a failing cover store (the module run here, in this page)
  const proto = IDBObjectStore.prototype, put = proto.put;
  proto.put = function () { throw new Error('storage full'); };
  const books = [mk('f1', 'Fail', red)];
  const moved = await (async () => { const m = await import('../../js/covers.js?fail'); return m.init(books); })();
  proto.put = put;
  ok('covers: when the cover store fails on load the inline cover is kept', moved === false && books[0].cover === red && !('f1' in (await idbAll())));
  await tick();

  // IndexedDB unreadable this session (simulated in the running app): export asks first, sync waits and keeps the server copy
  await idbClear(); await Covers.init([]); await Covers.put('c1', red);
  localStorage.setItem('reading-tracker', JSON.stringify(v2([mk('c1', 'Photo One', 'idb')], [])));
  const code = L.makeCode();
  localStorage.setItem('reading-tracker-sync', JSON.stringify({ server: 'https://sync.example', code, lastOk: null, dirty: true, error: null, ver: '"1"' }));
  await open('#/settings');
  const w = W(), cov = await w.eval("import('/js/covers.js')"), syn = await w.eval("import('/js/sync.js')");
  const good = cov.io.db;
  const fetched = []; w.fetch = async (url) => { fetched.push(url); return { ok: true, status: 200, headers: new w.Headers() }; };
  const kept = [...cov.map]; cov.map.clear(); cov.io.db = null; // IndexedDB failed this session: nothing was loaded
  let asked = null, made = false;
  w.confirm = (m) => { asked = m; return false; };
  w.URL.createObjectURL = () => { made = true; return 'blob:x'; };
  Object.defineProperty(w.navigator, 'canShare', { value: () => false, configurable: true });
  $('[data-act=export]').click(); await tick(150);
  ok('covers: export with unreadable photos asks first and exports nothing when declined', asked === 'Photos could not be read. Export without photos?' && !made, asked + ' ' + made);
  w.confirm = () => true;
  const exp2 = JSON.parse(await exported());
  ok('covers: export without photos goes ahead once confirmed', exp2.books[0].cover === null);
  await syn.upload();
  const st = JSON.parse(localStorage.getItem('reading-tracker-sync'));
  ok('covers: sync with unreadable photos does not upload, stays dirty, says why', fetched.length === 0 && st.dirty === true && st.error === 'Photos could not be read on this phone. Sync waits so the server keeps them.', JSON.stringify(st) + fetched.length);
  cov.io.db = good; for (const [k, v] of kept) cov.map.set(k, v); // IndexedDB works again: the photo is read and goes up inline
  await syn.upload();
  ok('covers: sync uploads once the photos can be read', fetched.length === 1 && JSON.parse(localStorage.getItem('reading-tracker-sync')).dirty === false);
  // a genuinely missing entry (IndexedDB worked) is not the failure case
  ok('covers: a missing entry with a working cover store is not "unreadable"', !Covers.unreadable([mk('x', 'X', 'idb')]) && cov.unreadable([mk('x', 'X', 'idb')]) === false);
  localStorage.removeItem('reading-tracker-sync');
  await idbClear();
}
