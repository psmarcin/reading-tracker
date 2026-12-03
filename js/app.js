import * as L from './logic.js';
import { data, save, setData, EXPORTED } from './store.js';
import { today, fmt, plural, int, hm, find, clone, undoData, showToast, hideToast, setMsg, swipeDown } from './ui.js';
import { home } from './home.js';
import { addBook, saveBook, formatChanged, pickCover, removeCover } from './add.js';
import { shelfScreen, setShelfView, setShelfQuery, filterShelf } from './shelf.js';
import { resetStats, setPeriodKind, stepPeriod, openDay, stats } from './stats.js';
import { settings, setField, fieldValue, applyTheme, setTheme, showKey, keyIsShown, refreshSyncStatus } from './settings.js';
import * as Sync from './sync.js';
import * as Covers from './covers.js';
import { setEditDay, setEditDate, detail, pauseSheet, backMessage } from './detail.js';
import { dlgLog, openSheet, pickBook, setDate, shortcut, saveSheet, finishSheet, timerStart, timerDiscard } from './sheet.js';
import { logScreen, logClick, saveEntry, resetLog, dlgEntry } from './log.js';
import { dlgMile, pending, setPending, celebrate, dlgRecap, recap, openRecap, renderRecap } from './recap.js';

const app = document.getElementById('app');
const dlgPause = document.getElementById('pause'), dlgBack = document.getElementById('back'), edge = document.getElementById('edge');

export function render() {
  const [, route = '', id] = location.hash.split('/');
  const screen = { '': home, add: addBook, edit: () => addBook(id), shelf: shelfScreen, log: logScreen, stats, settings, book: () => detail(id) }[route] || home;
  app.innerHTML = String(screen());
  edge.hidden = route !== 'book' && route !== 'log'; // edge swipe back only where a Back control exists
  if (route === 'shelf') filterShelf(app);
  const tab = { '': '#/', shelf: '#/shelf', stats: '#/stats', settings: '#/settings' }[route];
  for (const a of document.querySelectorAll('nav a')) a.toggleAttribute('aria-current', a.getAttribute('href') === tab);
}

// --- actions ---

// last export date is kept outside the data blob (see store.js)
const markExported = () => { try { localStorage.setItem(EXPORTED, today()); } catch { /* reminder just stays */ } render(); };

const submit = {
  'log-save': saveSheet,
  'edit-day-save'(form, book) {
    const page = int(form.day.value), date = form.dataset.date;
    const err = L.validatePage(data, book, date, page, today());
    if (err) return setMsg(form, err);
    const before = clone(data), ms = L.milestones(data, today());
    setData(L.editEntry(data, book.id, date, page, L.entriesOf(data, book.id).find((e) => e.date === date)?.minutes ?? null));
    save();
    setEditDay(null);
    render();
    showToast('Updated ' + fmt(date, { day: 'numeric', month: 'short' }) + ' · page ' + page, before);
    celebrate(L.crossed(ms, L.milestones(data, today())));
  },
  'date-save'(form, book) {
    const on = form.on.value, field = form.dataset.field;
    const first = L.entriesOf(data, book.id)[0]?.date;
    if (field === 'start' && !on && first) return setMsg(form, 'Started follows the first logged day, ' + fmt(first) + '.');
    const err = field === 'start' ? L.validateStarted(data, book, on, today()) : L.validateFinished(data, book, on, today());
    if (err) return setMsg(form, err);
    let counted = '';
    if (field === 'start') book.startedOn = on || null;
    else {
      book.finishedOn = on;
      // books finished before finishing logged the rest: credit it now, like finishing does
      const rest = book.totalPages - L.currentPage(data, book), next = L.finishRest(data, book, on);
      if (next !== data) {
        setData(next);
        counted = 'Counted the last ' + (book.format !== 'audio' ? plural(rest, 'page') : rest < 60 ? rest + ' min' : hm(rest)) + ' on ' + fmt(on, { day: 'numeric', month: 'short' });
      }
    }
    save();
    setEditDate(null);
    render();
    if (counted) showToast(counted);
  },
  'entry-save': saveEntry,
  add: saveBook,
  edit: saveBook,
};

function startReading(el, book) { setData(L.setStatus(data, book.id, 'reading', today())); save(); location.hash = '#/'; }

function pauseBook(next) {
  setData(next);
  save();
  dlgPause.close();
  location.hash = '#/';
  render(); // the hash may already be '#/'
}

const click = {
  'sync-on'() {
    const server = L.parseServer(document.getElementById('sync-server').value);
    if (!server) return syncMsg('That is not an https address. Sync stays off.');
    Sync.turnOn(server);
    showKey(true);
    render();
  },
  'sync-show'() { showKey(!keyIsShown()); render(); },
  async 'sync-copy'() {
    const el = document.getElementById('sync-key');
    try { await navigator.clipboard.writeText(el.textContent); syncMsg('Copied.', true); } catch {
      getSelection().selectAllChildren(el);
      syncMsg('Could not copy by itself. The key is selected: copy it from the menu.');
    }
  },
  'sync-off'() {
    if (!confirm('Turn off sync? The copy on the server stays, but it can then only be restored with the sync key you saved.')) return;
    Sync.turnOff();
    showKey(false);
    render();
  },
  'sync-restore': restoreSync,
  'sync-resume'() { Sync.resume(); render(); },
  'shelf-view'(el) { setShelfView(el.dataset.view); render(); },
  ...logClick,
  'log-back'() { // same rule as book-back: only trust a previous in-app screen
    if (['', 'shelf', 'stats', 'settings', 'book'].includes(prevRoute)) history.back(); else location.hash = '#/stats';
  },
  'book-back'(el, book) { // back to the screen the reader came from; opened directly: Today for a reading book, else the Shelf
    if (['', 'shelf', 'stats', 'log', 'settings'].includes(prevRoute)) history.back(); else location.hash = book?.status === 'reading' ? '#/' : '#/shelf';
  },
  'log-open'() { openSheet(); },
  'log-book'(el) { openSheet({ id: el.dataset.id }); },
  'log-pick'(el) { pickBook(el.dataset.id); },
  'log-day'(el) { openSheet({ date: el.dataset.date, fromBar: true }); },
  step(el) { // settings steppers
    applySetting(el.dataset.field, String(Math.max(1, fieldValue(el.dataset.field) + Number(el.dataset.d))));
  },
  'sheet-close'() { dlgLog.close(); },
  date(el) { setDate(el.dataset.date); },
  short: shortcut,
  'log-finish': finishSheet,
  'timer-start': timerStart,
  'timer-discard': timerDiscard,
  reload() { location.reload(); },
  'edit-day'(el) { setEditDay({ id: el.dataset.id, date: el.dataset.date }); render(); app.querySelector('input[name=day]')?.focus(); },
  'edit-day-cancel'() { setEditDay(null); render(); },
  'date-edit'(el) { setEditDate({ id: el.dataset.id, field: el.dataset.field }); render(); app.querySelector('input[type=date]')?.focus(); },
  'date-cancel'() { setEditDate(null); render(); },
  'target-clear'(el, book) { delete book.target; save(); render(); },
  'cover-remove'(el) { removeCover(el.form); },
  'milestone-close'() { dlgMile.close(); },
  period(el) { setPeriodKind(el.dataset.kind); render(); },
  'cal-day'(el) { openDay(el.dataset.date); render(); },
  'period-step'(el) { stepPeriod(Number(el.dataset.step)); render(); },
  undo() {
    if (!undoData) return;
    setData(undoData);
    save();
    hideToast();
    render();
  },
  'recap-next'() { recap.step++; renderRecap(); },
  'recap-cancel'() { dlgRecap.close(); },
  'recap-rate'(el) { recap.rating = L.rateStep(recap.rating, Number(el.dataset.n) || 0, Number(el.dataset.q) || 0); renderRecap(); },
  'recap-done'() {
    const b = find(recap.id), picked = document.getElementById('recap-date')?.value;
    const before = clone(data), ms = L.milestones(data, today());
    const on = picked && !L.validateFinished(data, b, picked, today()) ? picked : recap.date;
    setData(L.setStatus(data, b.id, 'finished', on));
    setData(L.finishRest(data, find(b.id), on)); // the rest of the book counts on the finish day
    find(b.id).rating = recap.rating;
    find(b.id).note = recap.note.trim();
    save();
    // queue before closing: the recap's close handler shows whatever is pending
    const reached = L.crossed(ms, L.milestones(data, today()));
    if (reached && (!pending || pending.startsWith('pages') || reached.startsWith('books'))) setPending(reached);
    dlgRecap.close();
    render();
    showToast('Added to shelf · ' + b.title, before);
  },
  rate(el, book) { book.rating = L.rateStep(book.rating, Number(el.dataset.n) || 0, Number(el.dataset.q) || 0); save(); render(); },
  finish(el, book) { openRecap(book, L.entriesOf(data, book.id).at(-1)?.date ?? today()); },
  pause(el, book) { dlgPause.innerHTML = String(pauseSheet(book)); dlgPause.showModal(); },
  'pause-close'() { dlgPause.close(); },
  'pause-do'(el, book) {
    const t = today(), kind = el.dataset.kind;
    pauseBook(kind === 'quit' ? L.setStatus(data, book.id, 'dnf', t) : L.setStatus(data, book.id, 'paused', t, kind === 'indef' ? null : L.pauseEnd(t, kind)));
  },
  'back-close'() { dlgBack.close(); },
  resume: startReading,
  start: startReading, // To read -> reading, from today
  'del-entry'(el, book) {
    const before = clone(data);
    setData(L.deleteEntry(data, book.id, el.dataset.date));
    save();
    render();
    showToast('Deleted ' + fmt(el.dataset.date, { day: 'numeric', month: 'short' }) + ' · ' + book.title, before);
  },
  'del-book'(el, book) {
    if (!confirm('Delete "' + book.title + '" and everything logged for it?')) return;
    data.books = data.books.filter((b) => b.id !== book.id);
    data.entries = data.entries.filter((e) => e.bookId !== book.id);
    if (save()) Covers.remove(book.id);
    location.hash = book.status === 'reading' ? '#/' : '#/shelf';
  },
  async export() {
    if (Covers.unreadable(data.books) && !confirm('Photos could not be read. Export without photos?')) return;
    const name = 'reading-tracker-' + today() + '.json';
    const file = new File([JSON.stringify(L.withInlineCovers(data, Covers.map), null, 2)], name, { type: 'application/json' });
    // iOS home-screen apps handle the share sheet (Save to Files) better than a download link.
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); markExported(); } catch (e) { if (e.name !== 'AbortError') alert('Export failed: ' + e.message); }
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
    markExported();
  },
};

// replace everything with a checked blob (an import or a sync restore), after asking
const replaceAll = async (blob, from) => {
  if (!confirm('Replace everything in the app with ' + plural(blob.books.length, 'book') + ' and ' + blob.entries.length + (blob.entries.length === 1 ? ' entry' : ' entries') + ' from ' + from + '?')) return false;
  await Covers.adopt(blob.books); // photos to IndexedDB first; one that cannot be stored stays inline
  setData({ version: 2, settings: blob.settings, books: blob.books, entries: blob.entries });
  if (save()) Covers.prune(blob.books.map((b) => b.id)); // only a saved import may drop the old photos
  applyTheme(L.themeOf(data.settings));
  return true;
};

const syncMsg = (text, ok = false) => { const m = document.getElementById('sync-msg'); m.className = ok ? 'msg ok' : 'msg'; m.textContent = text; };
async function restoreSync() {
  const key = L.parseSyncKey(document.getElementById('sync-restore').value);
  if (!key) return syncMsg('That is not a sync key (server address, #, code). Nothing was changed.');
  syncMsg('Looking for the copy…', true);
  const got = await Sync.fetchCopy(key);
  let blob, err = got.error;
  if (!err) try { blob = JSON.parse(got.text); } catch { err = 'The copy is not readable data.'; }
  err ||= L.validateBlob(blob);
  if (err) return syncMsg(err + ' Nothing was changed.');
  if (!(await replaceAll(blob, 'the sync copy'))) return syncMsg('');
  Sync.adopt(key.server, key.code); // after the save, which marked the data as changed: this phone now matches the copy
  showKey(false);
  render();
  syncMsg('Restored. Sync is on with this key.', true);
}

async function importFile(input) {
  const msg = document.getElementById('backup-msg');
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  let blob, err;
  try { blob = JSON.parse(await file.text()); } catch { err = 'That file is not a Reading Tracker export.'; }
  err ||= L.validateBlob(blob);
  if (err) { msg.className = 'msg'; msg.textContent = err + ' Nothing was changed.'; return; }
  if (!(await replaceAll(blob, 'this file'))) return;
  render();
  const done = document.getElementById('backup-msg'); // render() replaced the old node
  done.className = 'msg ok';
  done.textContent = 'Imported.';
}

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
function applySetting(name, raw) {
  const err = setField(name, raw);
  if (!err) { render(); return; }
  const m = document.getElementById('set-msg');
  m.className = 'msg'; m.textContent = err;
}
document.addEventListener('input', (e) => {
  if (e.target.dataset.act === 'shelf-search') { setShelfQuery(e.target.value); filterShelf(app); }
});
document.addEventListener('change', (e) => {
  if (e.target.dataset.act === 'set') applySetting(e.target.name, e.target.value);
  if (e.target.dataset.act === 'target') { // book-goals: Finish by
    const b = find(e.target.dataset.id), err = L.validateTarget(e.target.value, today());
    if (!b) return;
    if (err) { const m = document.getElementById('target-msg'); m.className = 'msg'; m.textContent = err; return; }
    if (e.target.value) b.target = e.target.value; else delete b.target;
    save();
    render();
  }
  if (e.target.dataset.act === 'pause-date') { // pause-until-date
    const b = find(e.target.dataset.id), on = e.target.value, err = on ? L.validatePauseDate(on, today()) : 'Pick a date.';
    if (!b) return;
    if (err) return setMsg(dlgPause, err);
    pauseBook(L.setStatus(data, b.id, 'paused', today(), on));
  }
  if (e.target.dataset.act === 'import') importFile(e.target);
  if (e.target.dataset.act === 'theme') setTheme(e.target.value);
  if (e.target.dataset.act === 'format') formatChanged(e.target.form);
  if (e.target.dataset.act === 'note') { const b = find(e.target.dataset.id); if (b) { b.note = e.target.value.trim(); save(); } }
  if (e.target.id === 'recap-date') { // a day before the last logged day is not taken
    if (e.target.value && !L.validateFinished(data, find(recap.id), e.target.value, today())) recap.date = e.target.value; else e.target.value = recap.date;
  }
  if (e.target.dataset.act === 'cover-file') pickCover(e.target);
  if (e.target.dataset.act === 'pick') {
    setDate(e.target.value);
  }
});
document.addEventListener('input', (e) => { if (e.target.dataset.act === 'recap-note') recap.note = e.target.value; });
dlgLog.addEventListener('click', (e) => { if (e.target === dlgLog) dlgLog.close(); }); // tap on the backdrop
for (const dlg of [dlgLog, dlgEntry, dlgPause]) swipeDown(dlg);

// swipe right from the left edge: the screen's own Back (the strip exists only on the book page and Reading log)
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
// Screens slide only when opening or leaving the book page or Reading log. Everything else renders synchronously:
// the view transition callback runs later, and other code sets location.hash and reads the DOM next.
const routeOf = (url) => (url.split('#')[1] || '').split('/')[1] ?? '';
const pushed = (route) => route === 'book' || route === 'log';
// ponytail: history.length is no use (the previous entry may be another site), so Back trusts the last in-app hash change.
// Edit, Add and book pages are not Back targets: after saving an edit, Back uses the fallback instead of reopening the form.
let prevRoute = null;
addEventListener('hashchange', (e) => {
  prevRoute = routeOf(e.oldURL);
  const anyOpen = [dlgLog, dlgRecap, dlgMile, dlgPause, dlgEntry, dlgBack].some((d) => d.open);
  const from = routeOf(e.oldURL), to = routeOf(e.newURL);
  resetStats();
  showKey(false);
  setEditDay(null);
  setEditDate(null);
  resetLog();
  for (const dlg of [dlgLog, dlgRecap, dlgMile, dlgPause, dlgEntry]) if (dlg.open) dlg.close();
  const swap = () => { render(); scrollTo(0, 0); };
  const slide = pushed(from) !== pushed(to) && !anyOpen && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!slide) { swap(); return; }
  const root = document.documentElement, done = () => root.classList.remove('push', 'pop');
  root.classList.add(pushed(to) ? 'push' : 'pop');
  document.startViewTransition(swap).finished.then(done, done);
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
  dlgBack.innerHTML = String(backMessage(r.returned.map(find)));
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

applyTheme(L.themeOf(data.settings));
// covers load before the first render so screens can stay synchronous; migrating inline photos saves once
if (await Covers.init(data.books)) save();
returnPaused();
render();
Sync.onChange(refreshSyncStatus);
Sync.start();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
  // a new version finished downloading while the app is open: offer a reload instead of waiting for a cold start
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data === 'update-ready') document.getElementById('update').hidden = false; });
}
