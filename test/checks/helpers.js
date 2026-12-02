// Shared helpers for the browser checks in test/checks/. smoke.html runs the modules; each default-exports an async function.
import * as L from '../../js/logic.js';
export { L };
export const out = []; export const ok = (name, cond, extra = '') => { out.push((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : ' :: ' + extra)); document.getElementById('out').textContent = out.join('\n'); }; // progress-hook
// values that one module hands to a later one (the first-run books)
export const S = {};
export const f = document.getElementById('f');
export const tick = (ms = 40) => new Promise((r) => setTimeout(r, ms));
export const D = () => f.contentDocument, W = () => f.contentWindow;
export const open = async (hash = '#/') => { f.src = 'about:blank'; await tick(); await new Promise((r) => { f.onload = r; f.src = '../index.html' + hash; }); await tick(80); W().confirm = () => true; };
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
