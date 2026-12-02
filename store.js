import * as L from './logic.js';
import { hideToast } from './ui.js';

// --- storage: one JSON blob, everything else is derived ---

export const KEY = 'reading-tracker';
const empty = () => ({ version: 1, books: [], entries: [] });

function load() {
  const raw = localStorage.getItem(KEY);
  if (raw == null) return empty();
  try {
    const d = JSON.parse(raw);
    if (!L.validateBlob(d)) return d;
  } catch { /* fall through */ }
  // Never overwrite data we cannot read: park it so it can be recovered by hand.
  localStorage.setItem(KEY + '-unreadable-' + Date.now(), raw);
  alert('Saved data could not be read. It was kept aside and the app starts empty.');
  return empty();
}

export let data = load();
export const save = () => {
  hideToast(); // any later change makes the offered undo stale
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    alert('Could not save: ' + e.message);
  }
};

// live binding: other modules read `data` and replace it through setData
export const setData = (next) => { data = next; };

// last export date, kept outside the data blob so a backup never carries its own timestamp
export const EXPORTED = KEY + '-exported';
export const lastExport = () => { try { return localStorage.getItem(EXPORTED); } catch { return null; } };
