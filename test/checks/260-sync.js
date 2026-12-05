import { L, ok, tick, D, W, open, txt, go, store, $, click, today, yest, v2, seed } from './helpers.js';

export default async function () {
// --- encrypted sync: a fake Worker answers for https://sync.example/ (fetch is stubbed on the app window) ---
  const SK = 'reading-tracker-sync', ADDR = 'https://sync.example/';
  const bytesOf = async (b) => new Uint8Array(await new (W().Response)(b).arrayBuffer());
  // the fake Worker: PUT stores bytes and the first write token per id (403 for another), GET returns them or 404
  const fakeWorker = (db = new Map(), toks = new Map()) => {
    const w = { db, toks, log: [], down: false };
    W().fetch = async (url, init = {}) => {
      const u = new URL(url), method = init.method || 'GET', id = u.pathname.split('/')[2];
      w.log.push({ url: String(url), method, auth: init.headers?.Authorization || '', body: init.body });
      if (w.down) throw new TypeError('offline');
      if (u.origin !== 'https://sync.example') throw new TypeError('unknown host');
      if (method === 'PUT') {
        const tok = (init.headers?.Authorization || '').slice(7);
        if (toks.has(id) && toks.get(id) !== tok) return new (W().Response)('no', { status: 403 });
        toks.set(id, tok); db.set(id, await bytesOf(init.body));
        return new (W().Response)('ok');
      }
      return db.has(id) ? new (W().Response)(db.get(id)) : new (W().Response)('no', { status: 404 });
    };
    return w;
  };
  const puts = (w) => w.log.filter((r) => r.method === 'PUT');
  const seed = () => { const d = v2([{ id: 'S1', title: 'Secret Title One', author: 'A', totalPages: 300, createdOn: L.addDays(today, -9) }, { id: 'S2', title: 'Secret Title Two', author: 'B', totalPages: 200, createdOn: L.addDays(today, -8) }, { id: 'S3', title: 'Secret Title Three', author: 'C', totalPages: 100, createdOn: L.addDays(today, -7) }], [{ bookId: 'S1', date: yest, page: 60 }]); localStorage.setItem('reading-tracker', JSON.stringify(d)); localStorage.removeItem(SK); };
  const goal = async (n) => { const i = $('input[name=goal-pages]'); i.value = String(n); i.dispatchEvent(new Event('change', { bubbles: true })); await tick(); };
  const keyText = () => $('#sync-key')?.textContent;

  seed(); await open('#/settings'); let w = fakeWorker();
  ok('sync: off by default, Settings offers Turn on and Restore', !!$('[data-act=sync-on]') && !!$('[data-act=sync-restore]') && !$('#sync-key') && !localStorage.getItem(SK));
  // bad addresses
  for (const bad of ['http://sync.example', 'sync.example', 'not an address', '']) {
    $('#sync-server').value = bad; await click('[data-act=sync-on]');
    if (!($('#sync-msg').textContent.includes('not an https address') && !localStorage.getItem(SK))) ok('sync: bad address refused (' + bad + ')', false, $('#sync-msg').textContent);
  }
  ok('sync: a text that is not an https address leaves sync off and says so', $('#sync-msg').textContent.includes('not an https address') && !localStorage.getItem(SK) && !!$('[data-act=sync-on]') && puts(w).length === 0);

  // turn on
  $('#sync-server').value = ' ' + ADDR + ' '; await click('[data-act=sync-on]'); await tick(300);
  const s1 = JSON.parse(localStorage.getItem(SK) || 'null'), code = s1?.code;
  ok('sync: Turn on shows Sync is on, the sync key, Copy and the warning', txt().includes('Sync is on') && keyText() === 'https://sync.example/#' + code && !!$('[data-act=sync-copy]') && txt().includes('only way to get your data back'), txt());
  ok('sync: the code is 128 bits as 26 base32 characters, the address is kept in the sync key only', L.cleanCode(code) === code && s1.server === 'https://sync.example' && !localStorage.getItem('reading-tracker').includes('sync.example') && !localStorage.getItem('reading-tracker').includes(code));
  const k = await L.deriveSync(code);
  ok('sync: the data is uploaded at once, to the derived id, with the derived write token', puts(w).length === 1 && puts(w)[0].url === 'https://sync.example/v/' + k.id && puts(w)[0].auth === 'Bearer ' + k.token, JSON.stringify(w.log.map((r) => r.url)));
  const sent = puts(w)[0] && await bytesOf(puts(w)[0].body), asText = sent ? new TextDecoder().decode(sent) : '';
  ok('sync: the request body is ciphertext, not JSON, and nothing names a book', (() => { try { JSON.parse(asText); return false; } catch { return !asText.includes('Secret') && !puts(w)[0].url.includes('Secret') && !puts(w)[0].auth.includes('Secret'); } })());
  ok('sync: the server copy decrypts, with the code, to the phone data', sent && await L.decryptText(k.key, sent) === localStorage.getItem('reading-tracker'));
  ok('sync: Settings says Last synced just now', txt().includes('Last synced just now') && JSON.parse(localStorage.getItem(SK)).dirty === false, txt());
  await click('[data-act=sync-copy]'); await tick(100);
  ok('sync: Copy answers', $('#sync-msg').textContent.length > 0);
  await click('[data-act=sync-show]');
  ok('sync: Hide sync key hides it', !$('#sync-key') && txt().includes('Show sync key'));
  await click('[data-act=sync-show]'); ok('sync: Show sync key shows it again', keyText() === 'https://sync.example/#' + code);

  // the export carries neither the code nor the address
  let exported = ''; Object.defineProperty(W().navigator, 'canShare', { value: () => true, configurable: true }); Object.defineProperty(W().navigator, 'share', { value: async ({ files }) => { exported = await files[0].text(); }, configurable: true });
  await go('#/settings'); await click('#app [data-act=export]'); await tick(100);
  ok('sync: the export holds neither the code nor the server address', exported.length > 100 && !exported.includes(code) && !exported.includes('sync.example') && !exported.includes('"server"') && L.validateBlob(JSON.parse(exported)) === null);

  // a change: saved at once, uploaded about 10 s later
  const n0 = puts(w).length; await goal(12);
  ok('sync: saving is instant and marks the copy as waiting', store().settings.goals.at(-1).pages === 12 && JSON.parse(localStorage.getItem(SK)).dirty === true);
  await tick(2000);
  ok('sync: no upload yet two seconds after the change', puts(w).length === n0);
  await tick(9500);
  ok('sync: the change uploads after the pause, and the status is current', puts(w).length === n0 + 1 && JSON.parse(localStorage.getItem(SK)).dirty === false && await L.decryptText(k.key, await bytesOf(puts(w).at(-1).body)) === localStorage.getItem('reading-tracker'), puts(w).length + ' ' + localStorage.getItem(SK));

  // offline: the phone keeps saving, the failure shows, the retry comes with the app opening online
  const st = JSON.parse(localStorage.getItem(SK)); localStorage.setItem(SK, JSON.stringify({ ...st, dirty: true })); // a change that could not be sent
  await open('#/settings'); w = fakeWorker(w.db, w.toks); w.down = true;
  await tick(1600);
  ok('sync: a failed upload keeps the data waiting and says uploads are failing', JSON.parse(localStorage.getItem(SK)).dirty === true && txt().includes('Uploads are failing') && !!$('#sync-status.msg') && !!store().books, txt());
  await goal(13);
  ok('sync: saving still works while sync is failing', store().settings.goals.at(-1).pages === 13);
  w.down = false; W().dispatchEvent(new Event('online')); await tick(500);
  ok('sync: coming back online retries and clears the failure', puts(w).length === 2 && JSON.parse(localStorage.getItem(SK)).dirty === false && !JSON.parse(localStorage.getItem(SK)).error && txt().includes('Last synced just now') && !txt().includes('failing'), txt());
  // retry when the app opens
  localStorage.setItem(SK, JSON.stringify({ ...JSON.parse(localStorage.getItem(SK)), dirty: true }));
  await open('#/settings'); w = fakeWorker(w.db, w.toks); await tick(1600);
  ok('sync: opening the app with a waiting change uploads it', puts(w).length === 1 && JSON.parse(localStorage.getItem(SK)).dirty === false, JSON.stringify(w.log.length));
  const keyString = 'https://sync.example/#' + code, serverDb = new Map(w.db), serverToks = new Map(w.toks), expectBooks = store().books.length, serverText = localStorage.getItem('reading-tracker');
  // another token for the same id is refused by the fake as by the real Worker, shown as failing
  const bad = JSON.parse(localStorage.getItem(SK)); localStorage.setItem(SK, JSON.stringify({ ...bad, dirty: true }));
  await open('#/settings'); w = fakeWorker(w.db, new Map([[k.id, 'other']])); await tick(1600);
  ok('sync: a refused upload (403) says why', txt().includes('Uploads are failing') && txt().includes('another copy'), txt());

  // restore on a new phone
  localStorage.clear(); localStorage.setItem('reading-tracker', JSON.stringify(v2([], [])));
  await open('#/settings'); w = fakeWorker(new Map(serverDb), new Map(serverToks));
  const snap = localStorage.getItem('reading-tracker');
  const restore = async (text) => { $('#sync-restore').value = text; await click('[data-act=sync-restore]'); await tick(500); };
  await restore('not a key');
  ok('sync: a malformed key changes nothing and says why', $('#sync-msg').textContent.includes('not a sync key') && $('#sync-msg').textContent.includes('Nothing was changed') && localStorage.getItem('reading-tracker') === snap && !localStorage.getItem(SK));
  await restore('https://sync.example/#' + L.makeCode());
  ok('sync: a key with no server copy says no copy was found and changes nothing', $('#sync-msg').textContent.includes('No copy was found') && $('#sync-msg').textContent.includes('Nothing was changed') && localStorage.getItem('reading-tracker') === snap && !localStorage.getItem(SK), $('#sync-msg').textContent);
  const badCode = L.makeCode(), bk = await L.deriveSync(badCode);
  w.db.set(bk.id, crypto.getRandomValues(new Uint8Array(80)));
  await restore('https://sync.example/#' + badCode);
  ok('sync: a copy that cannot be decrypted changes nothing', $('#sync-msg').textContent.includes('decrypted') && localStorage.getItem('reading-tracker') === snap && !localStorage.getItem(SK), $('#sync-msg').textContent);
  w.db.set(bk.id, await L.encryptText(bk.key, JSON.stringify({ version: 1, books: [], entries: [] })));
  await restore('https://sync.example/#' + badCode);
  ok('sync: a copy that fails the import check changes nothing', $('#sync-msg').textContent.includes('wrong version') && $('#sync-msg').textContent.includes('Nothing was changed') && localStorage.getItem('reading-tracker') === snap && !localStorage.getItem(SK), $('#sync-msg').textContent);
  let asked = ''; W().confirm = (t) => { asked = t; return false; };
  await restore(keyString);
  ok('sync: the confirmation shows the counts, and Cancel changes nothing', asked.includes('3 books') && asked.includes('1 entry') && localStorage.getItem('reading-tracker') === snap && !localStorage.getItem(SK), asked);
  W().confirm = () => true;
  await restore('  ' + keyString + '  ');
  ok('sync: restore on a new phone brings the books back and keeps sync on with that key', store().books.length === expectBooks && localStorage.getItem('reading-tracker') === serverText && JSON.parse(localStorage.getItem(SK)).code === code && JSON.parse(localStorage.getItem(SK)).dirty === false && txt().includes('Sync is on') && !L.validateBlob(store()), txt());
  ok('sync: restoring does not upload the same data again', puts(w).length === 0, String(puts(w).length));

  // turn off
  W().confirm = () => false; await click('[data-act=sync-off]');
  ok('sync: Cancel on Turn off keeps sync on', !!localStorage.getItem(SK));
  W().confirm = () => true; await click('[data-act=sync-off]');
  ok('sync: Turn off forgets the key and offers Turn on again', !localStorage.getItem(SK) && !!$('[data-act=sync-on]') && !$('#sync-key') && !txt().includes('Sync is on'));
  await goal(14); const before = puts(w).length; await tick(300);
  ok('sync: after Turn off a save leaves no sync state and nothing is sent', !localStorage.getItem(SK) && puts(w).length === before && store().settings.goals.at(-1).pages === 14);
  ok('sync: the Sync panel fits a narrow screen', D().documentElement.scrollWidth <= 390);
  localStorage.removeItem(SK);
}
