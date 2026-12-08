// Shared helpers for the browser checks in test/checks/. smoke.html runs the modules; each default-exports an async function.
// Every module starts with empty storage and no cover photos (smoke.html clears them), so it seeds what it needs: seed(), v2() or the app's own forms.
import * as L from '../../js/logic.js';
export { L };
export const out = []; export const ok = (name, cond, extra = '') => { out.push((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : ' :: ' + extra)); document.getElementById('out').textContent = out.join('\n'); }; // progress-hook
export const f = document.getElementById('f');
export const tick = (ms = 40) => new Promise((r) => setTimeout(r, ms));
export const D = () => f.contentDocument, W = () => f.contentWindow;
// the app awaits its covers before the first render, so wait for the screen to appear
export const open = async (hash = '#/') => { f.src = 'about:blank'; await tick(); await new Promise((r) => { f.onload = r; f.src = '../index.html' + hash; }); for (let n = 0; n < 100 && !D().getElementById('app')?.innerHTML.trim(); n++) await tick(20); await tick(80); W().confirm = () => true; };
// poll until fn() is truthy (up to 2 s)
export const until = async (fn) => { for (let n = 0; n < 100; n++) { try { if (await fn()) return true; } catch { /* not yet */ } await tick(20); } return false; };
// the cover store (IndexedDB, same origin as the app): everything in it as {bookId: dataUrl}, or empty it
const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const idb = () => new Promise((res, rej) => { const r = indexedDB.open('reading-tracker-covers', 1); r.onupgradeneeded = () => r.result.createObjectStore('covers'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
export const idbAll = async () => { const d = await idb(); const s = d.transaction('covers').objectStore('covers'); const [k, v] = await Promise.all([req(s.getAllKeys()), req(s.getAll())]); d.close(); return Object.fromEntries(k.map((x, i) => [x, v[i]])); };
export const idbClear = async () => { const d = await idb(); const tx = d.transaction('covers', 'readwrite'); tx.objectStore('covers').clear(); await new Promise((res) => { tx.oncomplete = res; }); d.close(); };
// a small JPEG data URL, a different colour per call argument
export const jpeg = (color) => { const c = document.createElement('canvas'); c.width = 60; c.height = 90; const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 60, 90); return c.toDataURL('image/jpeg', 0.7); };
// the text Export would hand over (Settings must be open): the share/download is intercepted
export const exported = async () => {
  const w = W(); let file = null;
  w.URL.createObjectURL = (x) => { file = x; return 'blob:test'; };
  Object.defineProperty(w.navigator, 'canShare', { value: () => false, configurable: true });
  $('[data-act=export]').click();
  await until(() => file);
  return file.text();
};
// pick a photo in the open add/edit form (a PNG; the app shrinks it to a JPEG)
export const photo = async (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#c33'; g.fillRect(0, 0, w, h); g.fillStyle = '#39c'; g.fillRect(w / 4, h / 4, w / 2, h / 2); return new File([await new Promise((r) => c.toBlob(r, 'image/png'))], 'cover.png', { type: 'image/png' }); };
export const choose = async (file) => { const dt = new DataTransfer(); dt.items.add(file); const i = $('[name=photo]'); i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); for (let n = 0; n < 50 && !$('#cover-prev img'); n++) await tick(20); };
export const txt = () => D().getElementById('app').textContent.replace(/\s+/g, ' ');
export const go = async (h) => { W().location.hash = h; await tick(); };
export const store = () => JSON.parse(localStorage.getItem('reading-tracker'));
export const $ = (s) => D().querySelector(s), $$ = (s) => [...D().querySelectorAll(s)];
export const sh = () => D().getElementById('log'), rc = () => D().getElementById('recap'), toast = () => D().getElementById('toast');
export const click = async (s) => { const el = typeof s === 'string' ? $(s) : s; if (!el) throw new Error('missing ' + s); el.click(); await tick(); };
export const fill = (form, vals) => { for (const [k, v] of Object.entries(vals)) form.elements[k].value = v; };
export const today = L.localDate(new Date()), yest = L.addDays(today, -1), d2 = L.addDays(today, -2), d3 = L.addDays(today, -3);
// a complete version 2 blob from short descriptions
export const v2 = (books, entries) => ({ version: 2, settings: L.defaultSettings(), books: books.map((b) => L.newBook(b)), entries: entries.map((e) => ({ minutes: null, ...e })) });
export const type = (name, v) => { const i = sh().querySelector('[name="' + name + '"]'); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); };
export const calc = () => sh().querySelector('#calc').textContent, msg = () => sh().querySelector('.msg').textContent;
export const openBook = (title) => click($$('button.book').find((b) => b.textContent.includes(title)));
export const setDay = async (d) => { if (d === today || d === yest) await click('[data-act=date][data-date="' + d + '"]'); else { const o = sh().querySelector('.dates input'); o.value = d; o.dispatchEvent(new Event('change', { bubbles: true })); await tick(); } };
export const pressed = () => sh().querySelector('.dates [aria-pressed=true]')?.textContent;
export const save = async () => { sh().querySelector('form').requestSubmit(); await tick(); };
export const dlg = (id) => D().getElementById(id);
export const imp = async (text) => { const dt = new DataTransfer(); dt.items.add(new File([text], 'x.json')); const i = $('[data-act=import]'); $('#backup-msg').textContent = ''; i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); for (let n = 0; n < 50 && !$('#backup-msg').textContent; n++) await tick(20); };
export const seed = (books, entries, settings) => { const d = v2(books, entries); if (settings) d.settings = { ...d.settings, ...settings }; localStorage.setItem('reading-tracker', JSON.stringify(d)); return open('#/'); };
// a colour token as #rrggbb, resolved where the app uses it (role tokens are light-dark() and follow the look)
export const tokHex = (name) => { const p = D().createElement('i'); p.style.color = 'var(' + name + ')'; D().body.append(p); const c = W().getComputedStyle(p).color; p.remove(); return '#' + c.match(/\d+(\.\d+)?/g).slice(0, 3).map((n) => Math.round(Number(n)).toString(16).padStart(2, '0')).join(''); };
