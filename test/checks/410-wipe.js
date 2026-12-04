import { L, ok, tick, D, W, open, txt, store, $, toast, click, v2, today, idbAll, idbClear, until, jpeg } from './helpers.js';

// --- wipe-data: Danger zone in Settings ---
export default async function () {
  const SK = 'reading-tracker-sync';
  const seed = async () => {
    await idbClear();
    const d = v2([{ id: 'a', title: 'Alpha', author: 'A', totalPages: 300, createdOn: L.addDays(today, -3), cover: L.COVER_MARK }], [{ bookId: 'a', date: today, page: 40 }]);
    d.settings.goals[0].pages = 33;
    localStorage.setItem('reading-tracker', JSON.stringify(d));
    localStorage.setItem(SK, JSON.stringify({ server: 'https://sync.example', code: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', lastOk: null, dirty: false, error: null }));
    localStorage.setItem('reading-tracker-exported', today);
    // put the photo in IndexedDB through the app's own database
    await new Promise((res, rej) => { const r = indexedDB.open('reading-tracker-covers', 1); r.onupgradeneeded = () => r.result.createObjectStore('covers'); r.onsuccess = () => { const tx = r.result.transaction('covers', 'readwrite'); tx.objectStore('covers').put(jpeg('#c33'), 'a'); tx.oncomplete = () => { r.result.close(); res(); }; }; r.onerror = rej; });
  };
  await seed();
  await open('#/settings');
  ok('wipe: seeded data loaded', store().books.length === 1);
  const btn = $('[data-act=wipe]');
  const last = [...D().querySelectorAll('#app section.panel')].at(-1);
  ok('wipe: Danger zone is the last section, with the muted line and a 44px full-width button', last.querySelector('h2').textContent === 'Danger zone' && last.contains(btn) && btn.type === 'button' && btn.textContent === 'Delete all data' && btn.getBoundingClientRect().height >= 44 && last.querySelector('.muted').textContent.includes('Export a backup first'));

  // cancel
  let asked = '', answer = false, puts = 0;
  W().confirm = (m) => { asked = m; return answer; };
  W().fetch = async () => { puts++; return new Response('', { status: 200 }); };
  await click(btn);
  ok('wipe: Cancel asks once and changes nothing', asked.includes('cannot be undone') && store().books.length === 1 && store().entries.length === 1 && !!localStorage.getItem(SK) && Object.keys(await idbAll()).length === 1 && W().location.hash === '#/settings');

  // confirm
  answer = true;
  await click($('[data-act=wipe]'));
  await until(() => W().location.hash === '#/' && toast() && !toast().hidden);
  await tick(200);
  const s = store();
  ok('wipe: OK empties books and entries and uses the first-start settings', s.books.length === 0 && s.entries.length === 0 && s.version === 2 && s.settings.goals[0].pages === L.defaultSettings().goals[0].pages && L.validateBlob(s) === null, JSON.stringify(s));
  ok('wipe: cover store emptied', Object.keys(await idbAll()).length === 0);
  ok('wipe: sync key and last backup marker removed, no upload attempted', localStorage.getItem(SK) === null && localStorage.getItem('reading-tracker-exported') === null && puts === 0, 'puts ' + puts);
  ok('wipe: lands on Today with the welcome state', txt().includes('Start with one book'), txt());
  ok('wipe: toast says All data deleted, with no Undo', toast().textContent.includes('All data deleted') && toast().querySelector('button').hidden);

  // reload
  await open('#/');
  ok('wipe: still empty after a reload, no sync, welcome shown', store().books.length === 0 && localStorage.getItem(SK) === null && txt().includes('Start with one book') && !localStorage.getItem('reading-tracker-exported'));
  await idbClear();
}
