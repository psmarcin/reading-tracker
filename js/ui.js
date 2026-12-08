import * as L from './logic.js';
import { data } from './store.js';
import { map as covers } from './covers.js';

// --- helpers ---

export const today = () => L.localDate(new Date());
export const yesterday = () => L.addDays(today(), -1);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
// Markup is built with html`...`: every interpolated value is escaped unless it came from html or raw().
// Arrays join (each item escaped unless it is html); null, undefined and false render as nothing.
class SafeHTML { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new SafeHTML(String(s));
const piece = (v) => (v == null || v === false ? '' : Array.isArray(v) ? v.map(piece).join('') : v instanceof SafeHTML ? v.s : esc(v));
export const html = (strs, ...vals) => new SafeHTML(strs.reduce((out, s, i) => out + piece(vals[i - 1]) + s));
export const fmt = (d, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(d + 'T12:00:00').toLocaleDateString('en-GB', opts);
export const dayName = (d) => (d === today() ? 'today' : d === yesterday() ? 'yesterday' : fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }));
export const dayTitle = (d) => fmt(d, { weekday: 'long' }) + ', ' + fmt(d, { day: 'numeric', month: 'short' });
// audiobook position in minutes as "2 h 05 min"
export const hm = (n) => Math.floor(n / 60) + ' h ' + String(n % 60).padStart(2, '0') + ' min';
export const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
export const ordinal = (n) => n + ((n % 10 === 1 && n % 100 !== 11) ? 'st' : (n % 10 === 2 && n % 100 !== 12) ? 'nd' : (n % 10 === 3 && n % 100 !== 13) ? 'rd' : 'th');
export const int = (s) => (/^[0-9]+$/.test(String(s).trim()) ? Number(s) : NaN);
// book-goals: the daily amount a Finish by target needs, as one line (null when there is nothing to say)
export const needLine = (b, p) => !p ? null
  : p.passed ? 'Target passed'
  : html`<span class="nw">${b.format === 'audio' ? p.need + ' min' : plural(p.need, 'page')} a day</span> to finish by <span class="nw">${fmt(b.target, { day: 'numeric', month: 'short' })}</span>`;
export const find = (id) => data.books.find((b) => b.id === id);
// ponytail: a book short of its last page never reads 100%
export const pct = (book) => { const cur = L.currentPage(data, book), n = Math.round((100 * cur) / book.totalPages); return cur >= book.totalPages ? n : Math.min(99, n); };
export const clone = (x) => JSON.parse(JSON.stringify(x));
export const shortDay = (d) => fmt(d, d.slice(0, 4) === today().slice(0, 4) ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
export const daysAgo = (n) => (n === 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago');
export const cover = (b, size = '') => L.coverSrc(b, covers)
  ? html`<span class="cover photo ${size}" aria-hidden="true"><img src="${L.coverSrc(b, covers)}" alt=""></span>`
  : html`<span class="cover ${size}" style="--c: ${L.coverColor(b.title)}" aria-hidden="true"><span>${b.title}</span></span>`;
// quarter-star rating (book-page-v2): each star is filled from --f (0..1) by a CSS gradient, so 4.25 shows four and a quarter
// a quarter cut by width shows far less (¼ ≈ 8 % of the star) or more (¾ ≈ 92 %), so quarters cut where that share of the area lies
// ponytail: measured on the SF ★ glyph iOS draws (% of the glyph box); other fonts differ by about 2 %, an SVG star would be exact
const AREA = { 0.25: 0.366, 0.5: 0.5, 0.75: 0.634 };
const fill = (rating, i) => { const f = Math.max(0, Math.min(1, (rating || 0) - (i - 1))); return AREA[f] ?? f; };
const stars = (rating) => [1, 2, 3, 4, 5].map((i) => html`<i class="${fill(rating, i) > 0 ? 'fl' : ''}" style="--f: ${fill(rating, i)}">★</i>`);
export const starDisplay = (rating) => html`<span class="stars qs" role="img" aria-label="${rating ? plural(rating, 'star') : 'Not rated'}">${stars(rating)}</span>`;
export const starLine = starDisplay;
// five whole-star buttons, then +¼ +½ +¾ on top of the whole part; the page handles data-n (whole) and data-q (quarters)
export const rateControl = (rating, act, id = '') => {
  const whole = Math.floor(rating || 0), part = Math.round(((rating || 0) - whole) * 4);
  return html`<div class="rate qrate" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map((n) => html`<button type="button" data-act="${act}" data-id="${id}" data-n="${n}" aria-pressed="${rating === n}" aria-label="${plural(n, 'star')}"><i class="${fill(rating, n) > 0 ? 'fl' : ''}" style="--f: ${fill(rating, n)}">★</i></button>`)}</div>
    <div class="quarters" role="group" aria-label="Add a part of a star">${[[1, '+¼'], [2, '+½'], [3, '+¾']].map(([q, t]) => html`<button type="button" class="quiet" data-act="${act}" data-id="${id}" data-q="${q}" aria-pressed="${part === q}" ${whole >= 5 ? 'disabled' : ''}>${t}</button>`)}</div>
    <p class="muted ratenum">${rating ? plural(rating, 'star') : 'Not rated'}</p>`;
};

// The app registers its render function at startup; screens call render() after changing data without importing app.js.
let renderApp = () => {};
export const setRender = (fn) => { renderApp = fn; };
export const render = () => renderApp();
// ponytail: iOS opens its date popover on the input and fires change at once; replacing the focused input closes the popover,
// so run `fn` (the re-render) when the input loses focus. Many changes while focused still run it once.
export const whenBlurred = (el, fn) => {
  if (document.activeElement !== el) return fn();
  if (el._later) return;
  el._later = true;
  el.addEventListener('focusout', () => { el._later = false; fn(); }, { once: true });
};

// --- screen state ---
// Everything a screen remembers between renders lives here, so one place says what is kept and when it goes.
// Not stored: a reload starts from these defaults. Fields reset by resetRouteView() go back on every route change.
export const view = {
  shelfView: 'year', // Shelf: 'year' or 'month' grouping of Read; kept for the session
  shelfQuery: '', // Shelf: search text; kept for the session
  calMode: 'goal', // Calendar: 'goal' (goal state per day) or 'books' (covers per day); kept for the session
  calMonth: null, // Calendar: 'YYYY-MM' shown, null = the current month; reset on route change
  calDay: null, // Calendar: date in the day panel, null = today in the current month and none in another; reset on route change
  logShown: 30, // Reading log: days on screen; reset on route change
  logEditing: null, // Calendar: {id, date} of the entry in the edit sheet; set when the sheet opens
  editDay: null, // Book page: {id, date} of the log row being edited; reset on route change
  editDate: null, // Book page: {id, field: 'start'|'finish'} of the date being changed; reset on route change
  logOpen: null, // Book page: id of the book whose folded log is open, so a re-render keeps it open; follows the toggle
  draftCover: null, // Add / Edit form: the cover photo as a data URL; set whenever the form renders
  draftEdited: false, // Add / Edit form: photo picked or removed since the form opened; reset when the form renders
  lookupHits: [], // Add form: rows of the last book lookup, picked by index; reset when the form renders and after a pick
  keyShown: false, // Settings: the sync key is visible; reset on route change
  goalEdit: null, // Month and year pages: 'month' or 'year' while that page's goal form is open; reset on route change
  recapPending: null, // milestone waiting for the finish recap to close; taken when the recap closes
  undoData: null, // snapshot the toast's Undo restores; cleared when the toast hides
  syncing: false, // Settings: a Sync now is running (the button says Syncing…); cleared when it ends
};
const routeState = () => ({ logShown: 30, calMonth: null, calDay: null, editDay: null, editDate: null, keyShown: false, goalEdit: null });
export const resetRouteView = () => Object.assign(view, routeState());

// --- toast with one level of undo ---

const toastEl = document.getElementById('toast');
let toastTimer = 0;
export function showToast(text, snapshot) {
  toastEl.querySelector('span').textContent = text;
  toastEl.querySelector('button').hidden = !snapshot;
  view.undoData = snapshot;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 6500);
}
export function hideToast() { toastEl.hidden = true; view.undoData = null; }

// Swipe down on a sheet's top strip (.grab) closes it: past a quarter of its height, or on a quick flick; otherwise it snaps back.
// Delegated on the dialog because sheet.js re-renders the grab bar. dlg.close() runs the existing close handlers.
export function swipeDown(dlg) {
  let drag = null;
  const place = (y) => { dlg.style.transform = y ? 'translateY(' + y + 'px)' : ''; };
  const snap = () => {
    dlg.style.transition = 'transform .2s';
    place(0);
    setTimeout(() => { dlg.style.transition = ''; }, 220);
  };
  dlg.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.grab')) return;
    drag = { id: e.pointerId, y: e.clientY, t: e.timeStamp, dy: 0 };
    dlg.style.transition = '';
  });
  dlg.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.dy = Math.max(0, e.clientY - drag.y);
    place(drag.dy);
  });
  dlg.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = Math.max(0, e.clientY - drag.y), ms = Math.max(1, e.timeStamp - drag.t);
    drag = null;
    if (dy > dlg.offsetHeight / 4 || (dy >= 40 && dy / ms > 0.5)) dlg.close(); else snap();
  });
  dlg.addEventListener('pointercancel', () => { if (drag) { drag = null; snap(); } });
  dlg.addEventListener('close', () => { drag = null; dlg.style.transition = ''; place(0); });
}

export const setMsg = (el, text) => { const m = el.querySelector('.msg'); m.className = 'msg'; m.textContent = text; };
