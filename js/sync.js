import * as L from './logic.js';
import { data, KEY, hooks } from './store.js';
import * as Covers from './covers.js';
const covers = Covers.map;

// Encrypted sync client. The sync key (server address and code) lives in its own local key, never in the data blob
// or an export: { server, code, lastOk: null|ISO, dirty: bool, error: null|string }. Sync never blocks a save:
// the store calls changed() after saving, and every network error ends up as text in the state, shown in Settings.
export const SYNC = KEY + '-sync';
const DELAY = 10000; // after the last change
const TIMEOUT = 30000; // ms a request may take
const OPEN_DELAY = 1000; // ponytail: after the first paint, so opening the app is never slowed by a network call

export const state = () => {
  try {
    const s = JSON.parse(localStorage.getItem(SYNC));
    return s && typeof s.server === 'string' && L.cleanCode(s.code) ? s : null;
  } catch { return null; }
};
const put = (s) => { try { localStorage.setItem(SYNC, JSON.stringify(s)); } catch { /* ponytail: no storage, no sync state */ } };
let tell = () => {}; // set by app.js: refreshes the status line in Settings
export const onChange = (fn) => { tell = fn; };

let timer = null, busy = false, again = false, rev = 0;

const reason = (e, status) => {
  if (e?.message === 'photos') return 'Photos could not be read on this phone. Sync waits so the server keeps them.';
  if (status === 403) return 'The server refused the upload: this code belongs to another copy.';
  if (status === 429) return 'Too many uploads. It will retry later.';
  if (status === 413) return 'The data is too big for the server.';
  if (status) return 'The server answered ' + status + '.';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'Offline. It will retry when the phone is online.';
  return 'Could not reach the server. It will retry when the app opens.';
};

// upload the whole data now; returns when done, never throws
export async function upload() {
  const s = state();
  if (!s || s.paused) return; // paused: the data here was reset, so it must not replace the server copy
  if (busy) { again = true; return; }
  busy = true;
  clearTimeout(timer);
  const mark = rev;
  let status = 0;
  try {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new Error('offline');
    if (Covers.unreadable(data.books)) throw new Error('photos'); // never send cover: null over the server copy because IndexedDB failed
    const k = await L.deriveSync(s.code);
    const body = await L.encryptText(k.key, JSON.stringify(L.withInlineCovers(data, covers))); // photos go up inline, as in an export
    const r = await fetch(s.server + '/v/' + k.id, { method: 'PUT', headers: { Authorization: 'Bearer ' + k.token }, body, signal: AbortSignal.timeout(TIMEOUT) }); // a hung request must not keep busy set for ever
    status = r.status;
    if (!r.ok) throw new Error('status ' + r.status);
    const now = state(); // the reader may have turned sync off or changed it meanwhile
    if (now && now.code === s.code) put({ ...now, lastOk: new Date().toISOString(), dirty: rev !== mark, error: null });
  } catch (e) {
    const now = state();
    if (now && now.code === s.code) put({ ...now, dirty: true, error: reason(e, status) });
  } finally {
    busy = false;
    tell();
    if (again) { again = false; schedule(); }
  }
}

function schedule(ms = DELAY) {
  clearTimeout(timer);
  timer = setTimeout(upload, ms);
}

// after every save: remember there is something to send, send it about 10 s after the last change
export function changed() {
  const s = state();
  if (!s) return;
  rev++;
  if (!s.dirty) put({ ...s, dirty: true });
  schedule();
}
hooks.saved = changed;

// app open and back online: send what is waiting
export function start() {
  const retry = () => { if (state()?.dirty) upload(); };
  addEventListener('online', retry);
  // visible: retry what failed; hidden: send a pending change now, the 10 s timer may never fire in the background
  document.addEventListener('visibilitychange', retry);
  if (state()?.dirty) schedule(OPEN_DELAY);
}

// the reader chose to upload what is here after a reset
export function resume() {
  const s = state();
  if (!s) return;
  const { paused, ...rest } = s;
  put({ ...rest, dirty: true });
  upload();
}

// turn sync on for this server: new code, first upload; returns the new state
export function turnOn(server) {
  const s = { server, code: L.makeCode(), lastOk: null, dirty: true, error: null };
  put(s);
  upload();
  return s;
}
export function turnOff() { clearTimeout(timer); try { localStorage.removeItem(SYNC); } catch { /* nothing to remove */ } }

// after a restore: this phone now matches the copy under this key
export function adopt(server, code) {
  clearTimeout(timer);
  put({ server, code, lastOk: new Date().toISOString(), dirty: false, error: null });
}

// download and decrypt the copy for a sync key: {text} or {error}; never throws
export async function fetchCopy({ server, code }) {
  let r;
  try {
    const k = await L.deriveSync(code);
    r = await fetch(server + '/v/' + k.id, { signal: AbortSignal.timeout(TIMEOUT) });
    if (r.status === 404) return { error: 'No copy was found for that sync key.' };
    if (!r.ok) return { error: 'The server answered ' + r.status + '.' };
    try { return { text: await L.decryptText(k.key, await r.arrayBuffer()) }; } catch { return { error: 'The copy could not be decrypted with that code.' }; }
  } catch { return { error: 'Could not reach the server.' }; }
}

export function status(now = Date.now()) {
  const s = state();
  if (!s) return '';
  if (s.paused) return 'Sync is paused: the data on this phone was reset. Restore from sync to get it back, or resume to upload what is here now.';
  const last = s.lastOk ? 'Last synced ' + L.syncAgo(s.lastOk, now) + '.' : 'Not synced yet.';
  return s.error ? last + ' Uploads are failing: ' + s.error : last;
}
