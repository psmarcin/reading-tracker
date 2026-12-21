import * as L from './logic.js';
import { data, save, setData } from './store.js';
import { today, find, view, resetRouteView, hideToast, setRender, swipeDown } from './ui.js';
import { home } from './home.js';
import * as Add from './add.js';
import * as Shelf from './shelf.js';
import * as Calendar from './calendar.js';
import * as Log from './log.js';
import * as Goals from './goals.js';
import * as GoalPages from './goalpages.js';
import * as Settings from './settings.js';
import * as Sync from './sync.js';
import * as Badge from './badge.js';
import * as Covers from './covers.js';
import * as Detail from './detail.js';
import * as Sheet from './sheet.js';
import * as Recap from './recap.js';
import * as Refresh from './refresh.js';
import * as News from './news.js';

const app = document.getElementById('app'), edge = document.getElementById('edge');
const { dlgPause, dlgBack } = Detail, { dlgLog } = Sheet, { dlgEntry } = Calendar, { dlgRecap, dlgMile } = Recap, { dlgNews } = News;

export function render() {
  const [, route = '', id] = location.hash.split('/');
  const screen = { '': home, add: Add.addBook, edit: () => Add.addBook(id), shelf: Shelf.shelfScreen, calendar: Calendar.calendar, log: Log.logScreen, goals: Goals.goals, month: () => GoalPages.monthPage(id), year: () => GoalPages.yearPage(id), settings: Settings.settings, book: () => Detail.detail(id) }[route] || home;
  app.innerHTML = String(screen());
  edge.hidden = !pushed(route); // edge swipe back only where a Back control exists
  if (route === 'shelf') Shelf.filterShelf(app);
  const tab = { '': '#/', shelf: '#/shelf', calendar: '#/calendar', log: '#/calendar', goals: '#/goals', month: '#/goals', year: '#/goals' }[route]; // Settings is no tab
  for (const a of document.querySelectorAll('nav a')) a.toggleAttribute('aria-current', a.getAttribute('href') === tab);
}
setRender(render);

// --- actions ---
// Each screen module exports its own handlers by data-act; they are merged here. Only routing and the toast's Undo live in this file.

const merge = (key) => Object.assign({}, ...[Add, Shelf, Calendar, Log, Goals, GoalPages, Settings, Detail, Sheet, Recap, Refresh, News].map((m) => m[key]));
const click = {
  ...merge('actions'),
  'book-back'(el, book) { // back to the screen the reader came from; opened directly: Today for a reading book, else Books
    if (['', 'shelf', 'calendar', 'log', 'goals', 'month', 'year', 'settings'].includes(prevRoute)) history.back(); else location.hash = book?.status === 'reading' ? '#/' : '#/shelf';
  },
  'goals-back'() { // Settings, month and year pages: back to where the reader came from, else Goals
    if (['', 'shelf', 'calendar', 'goals', 'month', 'year'].includes(prevRoute)) history.back(); else location.hash = '#/goals';
  },
  'log-back'() { // Reading log: back to where the reader came from, else the Calendar
    if (['', 'shelf', 'calendar', 'goals', 'book'].includes(prevRoute)) history.back(); else location.hash = '#/calendar';
  },
  reload() { location.reload(); },
  undo() {
    if (!view.undoData) return;
    setData(view.undoData);
    save();
    hideToast();
    render();
  },
};
const submit = merge('submits'), change = merge('changes'), input = merge('inputs');

document.addEventListener('submit', (e) => {
  const act = e.target.dataset.act;
  if (!submit[act]) return;
  e.preventDefault();
  submit[act](e.target, find(e.target.dataset.id));
});
document.addEventListener('click', (e) => {
  const el = e.target.closest('button[data-act], input[data-act], tr[data-act]');
  if (!el) return;
  if (el.dataset.act === 'pick') { try { el.showPicker(); } catch { /* iOS opens it natively */ } return; }
  click[el.dataset.act]?.(el, find(el.dataset.id));
});
document.addEventListener('input', (e) => input[e.target.dataset.act]?.(e.target));
document.addEventListener('change', (e) => {
  change[e.target.dataset.act]?.(e.target);
  if (e.target.id === 'recap-date') Recap.recapDate(e.target);
});
for (const dlg of [dlgLog, dlgNews]) dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // tap on the backdrop
for (const dlg of [dlgLog, dlgEntry, dlgPause, dlgRecap, dlgNews]) swipeDown(dlg);

// swipe right from the left edge: the screen's own Back (the strip exists only on pushed screens)
let edgeFrom = null;
edge.addEventListener('pointerdown', (e) => { edgeFrom = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
edge.addEventListener('pointerup', (e) => {
  const s = edgeFrom;
  edgeFrom = null;
  if (!s || s.id !== e.pointerId || edge.hidden) return;
  const dx = e.clientX - s.x, dy = e.clientY - s.y;
  if (dx > 60 && Math.abs(dy) < dx) app.querySelector('.back')?.click();
});
edge.addEventListener('pointercancel', () => { edgeFrom = null; });
// Screens slide only when opening or leaving a pushed screen (book page, Settings, month and year pages, Reading log). Everything else renders synchronously:
// the view transition callback runs later, and other code sets location.hash and reads the DOM next.
const routeOf = (url) => (url.split('#')[1] || '').split('/')[1] ?? '';
function pushed(route) { return ['book', 'settings', 'month', 'year', 'log'].includes(route); }
// ponytail: history.length is no use (the previous entry may be another site), so Back trusts the last in-app hash change.
// Edit, Add and book pages are not Back targets: after saving an edit, Back uses the fallback instead of reopening the form.
let prevRoute = null;
// A Back tap, the edge strip, tabs and links are all clicks. A pop with no click behind it came from the system back swipe,
// which already slid the page, so the app must not slide it again (ponytail: 1 s window; hasUAVisualTransition where supported).
let lastClick = 0, uaSlid = false;
document.addEventListener('click', () => { lastClick = Date.now(); }, true);
addEventListener('popstate', (e) => { uaSlid = !!e.hasUAVisualTransition; });
// The browser's own scroll restore runs on the old page before hashchange, so the book page jumped for a frame on Back.
// The app keeps each address's scroll itself: leaving a pushed screen returns the list to where it was; everything else starts at the top.
history.scrollRestoration = 'manual';
const scrollOf = {};
addEventListener('hashchange', (e) => {
  prevRoute = routeOf(e.oldURL);
  scrollOf[e.oldURL] = scrollY;
  const anyOpen = [dlgLog, dlgRecap, dlgMile, dlgPause, dlgEntry, dlgBack, dlgNews].some((d) => d.open);
  const from = routeOf(e.oldURL), to = routeOf(e.newURL);
  resetRouteView();
  for (const dlg of [dlgLog, dlgRecap, dlgMile, dlgPause, dlgEntry, dlgNews]) if (dlg.open) dlg.close();
  const y = pushed(from) && !pushed(to) ? scrollOf[e.newURL] ?? 0 : 0;
  const swap = () => { render(); scrollTo(0, y); };
  const systemBack = uaSlid || (pushed(from) && !pushed(to) && Date.now() - lastClick > 1000);
  uaSlid = false;
  const slide = pushed(from) !== pushed(to) && !systemBack && !anyOpen && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!slide) { swap(); return; }
  const root = document.documentElement, done = () => root.classList.remove('push', 'pop');
  // iPhone restores the page scroll on Back by itself (it ignores scrollRestoration there), and a scroll change
  // during the slide moved the screens (the Back flash and jump). So both screens are pinned to the screen while
  // the slide runs: the page collapses and has nothing to scroll; the real scroll is set when the slide ends.
  // ponytail: pinning swaps #app's layout for 300 ms; fine while nothing inside #app is position: sticky.
  const pin = (top) => Object.assign(app.style, { position: 'fixed', left: '0', right: '0', top: top + 'px' });
  pin(-scrollY);
  root.classList.add(pushed(to) ? 'push' : 'pop');
  const end = () => { Object.assign(app.style, { position: '', left: '', right: '', top: '' }); scrollTo(0, y); done(); };
  document.startViewTransition(() => { render(); pin(-y); }).finished.then(end, end);
});
// Reopening after a while (next morning): refresh "today" on screen.
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  textSize();
  if (Date.now() - hiddenAt < 5 * 60 * 1000 || dlgLog.open || dlgRecap.open) return;
  if (!location.hash.startsWith('#/add') && !location.hash.startsWith('#/edit')) render();
  returnPaused();
});

// Paused books whose date has come are reading again: save first, then one message naming them.
function returnPaused() {
  const r = L.returnPaused(data, today());
  if (!r.returned.length) return;
  setData(r.data);
  save();
  render();
  if (dlgBack.open) return;
  dlgBack.innerHTML = String(Detail.backMessage(r.returned.map(find)));
  dlgBack.showModal();
}

// --- native feel ---

// iOS applies :active only when some touch listener exists
document.addEventListener('touchstart', () => {}, { passive: true });

// Dynamic Type: measure the phone's body text size; the root size follows within 16..20 px, the iPhone default giving 16
function textSize() {
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;font:-apple-system-body';
  document.body.append(probe);
  const px = parseFloat(getComputedStyle(probe).fontSize);
  probe.remove();
  document.documentElement.style.fontSize = L.baseFontPx(px) + 'px';
}
textSize();

Settings.applyTheme(L.themeOf(data.settings));
// covers load before the first render so screens can stay synchronous; migrating inline photos saves once
const migrated = await Covers.init(data.books);
Sync.seedBase(); // before the first save below, while the data here still matches the last synced copy
if (migrated) save();
returnPaused();
render();
News.newsOnStart(data.books.length > 0, dlgBack.open);
Sync.onChange(Settings.refreshSyncStatus);
// a newer copy from another device: put it in place unless the reader is in the middle of something (then the next pull tries again)
Sync.onRemote(async (blob, clean) => {
  const busy = [dlgLog, dlgRecap, dlgMile, dlgPause, dlgEntry, dlgBack, dlgNews].some((d) => d.open) || /^#\/(add|edit)/.test(location.hash) || document.activeElement?.matches('input, textarea, select');
  if (busy) return false;
  await Covers.adopt(blob.books); // photos to IndexedDB first, as a restore does
  if (!clean()) return false; // the reader saved something while the photos were stored: keep it, the copies now differ
  setData({ version: 2, settings: blob.settings, books: blob.books, entries: blob.entries });
  if (!save()) return false;
  Covers.prune(blob.books.map((b) => b.id));
  Settings.applyTheme(L.themeOf(data.settings));
  render();
  return true;
});
Sync.start();
Badge.start();
Badge.update();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
  // a new version finished downloading while the app is open: offer a reload instead of waiting for a cold start
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data === 'update-ready') document.getElementById('update').hidden = false; });
  navigator.serviceWorker.controller?.postMessage({ type: 'hello', since: performance.timeOrigin }); // see the message handler in sw.js
}
