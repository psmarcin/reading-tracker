import * as L from './logic.js';
import { hideToast } from './ui.js';

// --- storage: one JSON blob, everything else is derived ---

export const KEY = 'reading-tracker';
const empty = L.emptyData;

// The empty data must never replace the server copy: mark sync paused (sync.js owns the key KEY + '-sync'; writing it here
// avoids an import cycle). Nothing happens when sync is off.
function pauseSync() {
  try {
    const raw = localStorage.getItem(KEY + '-sync');
    if (raw) localStorage.setItem(KEY + '-sync', JSON.stringify({ ...JSON.parse(raw), paused: true }));
  } catch { /* ponytail: no readable sync state, nothing to pause */ }
}

function load() {
  const raw = localStorage.getItem(KEY);
  if (raw == null) return empty();
  try {
    const d = JSON.parse(raw);
    if (!L.validateBlob(d)) return d;
  } catch { /* fall through */ }
  // Never lose data we cannot read (an older format, or damage): copy it aside untouched so it can be recovered by hand,
  // then start empty. The copy is written first; the empty blob replaces it only after, so the notice shows once.
  try {
    pauseSync();
    localStorage.setItem(KEY + '-unreadable-' + Date.now(), raw);
    localStorage.setItem(KEY, JSON.stringify(empty()));
  } catch (e) {
    alert('Saved data could not be read and could not be moved aside: ' + e.message);
    return empty();
  }
  alert('Saved data is in an older or unreadable format. It was kept aside, not deleted, and the app starts empty.');
  return empty();
}

export let data = load();
// hooks.saved: set by sync.js, called after every successful save; its failure never affects saving
export const hooks = { saved: null };
export const save = () => {
  hideToast(); // any later change makes the offered undo stale
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    alert('Could not save: ' + e.message);
    return false;
  }
  try { hooks.saved?.(); } catch { /* sync must never break saving */ }
  return true;
};

// live binding: other modules read `data` and replace it through setData
export const setData = (next) => { data = next; };

// reading timer: {bookId, start, pausedAt?} (epoch ms) in its own key, outside the blob (exports and imports never carry it)
export const TIMER = KEY + '-timer';
export function timer() {
  try {
    const t = JSON.parse(localStorage.getItem(TIMER));
    return t && typeof t.bookId === 'string' && Number.isFinite(t.start) && (t.pausedAt == null || Number.isFinite(t.pausedAt)) ? t : null;
  } catch { return null; }
}
export const startTimer = (bookId) => { try { localStorage.setItem(TIMER, JSON.stringify({ bookId, start: Date.now() })); } catch { /* ponytail: no storage, no timer */ } };
export const putTimer = (t) => { try { localStorage.setItem(TIMER, JSON.stringify(t)); } catch { /* ponytail: no storage, no pause */ } };
export const clearTimer = () => { try { localStorage.removeItem(TIMER); } catch { /* nothing to clear */ } };
// the timer, unless its book is gone or no longer being read: that one is removed
export function liveTimer() {
  const t = timer();
  const b = t && data.books.find((x) => x.id === t.bookId);
  if (t && (b?.status !== 'reading' || b.format === 'audio')) { clearTimer(); return null; } // audiobooks have no timer
  return t;
}

// last export date, kept outside the data blob so a backup never carries its own timestamp
export const EXPORTED = KEY + '-exported';
export const lastExport = () => { try { return localStorage.getItem(EXPORTED); } catch { return null; } };
