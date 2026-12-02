import * as L from './logic.js';
import { data } from './store.js';

// --- helpers ---

export const today = () => L.localDate(new Date());
export const yesterday = () => L.addDays(today(), -1);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
export const fmt = (d, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(d + 'T12:00:00').toLocaleDateString('en-GB', opts);
export const dayName = (d) => (d === today() ? 'today' : d === yesterday() ? 'yesterday' : fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }));
export const dayTitle = (d) => fmt(d, { weekday: 'long' }) + ', ' + fmt(d, { day: 'numeric', month: 'short' });
// audiobook position in minutes as "2 h 05 min"
export const hm = (n) => Math.floor(n / 60) + ' h ' + String(n % 60).padStart(2, '0') + ' min';
export const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
export const ordinal = (n) => n + ((n % 10 === 1 && n % 100 !== 11) ? 'st' : (n % 10 === 2 && n % 100 !== 12) ? 'nd' : (n % 10 === 3 && n % 100 !== 13) ? 'rd' : 'th');
export const int = (s) => (/^[0-9]+$/.test(String(s).trim()) ? Number(s) : NaN);
export const find = (id) => data.books.find((b) => b.id === id);
export const pct = (book) => Math.round((100 * L.currentPage(data, book)) / book.totalPages);
export const clone = (x) => JSON.parse(JSON.stringify(x));
export const shortDay = (d) => fmt(d, d.slice(0, 4) === today().slice(0, 4) ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
export const daysAgo = (n) => (n === 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago');
export const cover = (b, size = '') => b.cover
  ? `<span class="cover photo ${size}" aria-hidden="true"><img src="${esc(b.cover)}" alt=""></span>`
  : `<span class="cover ${size}" style="--c: ${L.coverColor(b.title)}" aria-hidden="true"><span>${esc(b.title)}</span></span>`;
export const starLine = (n) => `<span class="stars" aria-label="${n ? plural(n, 'star') : 'Not rated'}">${'★'.repeat(n || 0)}<i>${'★'.repeat(5 - (n || 0))}</i></span>`;
export const rateButtons = (rating, act, id = '') => '<div class="rate" role="group" aria-label="Rating">' +
  [1, 2, 3, 4, 5].map((n) => `<button type="button" data-act="${act}" data-id="${id}" data-n="${n}" class="${n <= (rating || 0) ? 'on' : ''}" aria-pressed="${rating === n}" aria-label="${plural(n, 'star')}">★</button>`).join('') + '</div>';

// --- toast with one level of undo ---

const toastEl = document.getElementById('toast');
export let undoData = null;
let toastTimer = 0;
export function showToast(text, snapshot) {
  toastEl.querySelector('span').textContent = text;
  toastEl.querySelector('button').hidden = !snapshot;
  undoData = snapshot;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 6500);
}
export function hideToast() { toastEl.hidden = true; undoData = null; }

export const setMsg = (el, text) => { const m = el.querySelector('.msg'); m.className = 'msg'; m.textContent = text; };
