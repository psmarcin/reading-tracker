import * as L from './logic.js';
import { data, KEY, hooks } from './store.js';
import * as Covers from './covers.js';
const covers = Covers.map;

// Encrypted sync client. The sync key (server address and code) lives in its own local key, never in the data blob
// or an export: { server, code, lastOk: null|ISO, dirty: bool, error: null|string, ver?: ETag, conflict?: true }. Sync never blocks
// a save: the store calls changed() after saving, and every network error ends up as text in the state, shown in Settings.
// ver is the server version this device last matched: uploads name it (If-Match), pulls ask for anything newer (If-None-Match).
// Both devices changed: merge() combines them (see L.mergeBlobs). conflict: a merge could not finish; nothing is overwritten.
export const SYNC = KEY + '-sync';
// the copy this device last synced (photos as fingerprints), the base of a three-way merge; never in an export
const BASE = KEY + '-sync-base';
const keepBase = (blob) => { try { localStorage.setItem(BASE, JSON.stringify(L.syncBase(blob))); } catch { /* ponytail: no room; a merge without a base keeps both sides' records */ } };
const loadBase = () => { try { return JSON.parse(localStorage.getItem(BASE)); } catch { return null; } };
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
let applyRemote = async () => false; // set by app.js: (blob, clean) puts a pulled copy in place; false = not now (a sheet or form is open, or clean() turned false)
export const onRemote = (fn) => { applyRemote = fn; };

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

// upload the whole data now; resolves 'ok', 'stale' (another device uploaded first: a merge follows), 'error' or 'skip'; never throws.
// blind: send without a version on purpose (a new key, no server copy, the reader's choice after a reset, a merged copy).
// Otherwise a device with neither a version nor a base (linked before versions existed, unused since) merges first, so its
// old copy never replaces the server copy unseen.
export async function upload(blind = false) {
  const s = state();
  if (!s || s.paused || s.conflict) return 'skip'; // paused: the data here was reset; conflict: a merge could not finish. Neither may replace the server copy
  if (busy) { again = true; return 'skip'; }
  busy = true;
  clearTimeout(timer);
  const mark = rev;
  let status = 0, out = 'error';
  try {
    if (!s.ver && !blind && !loadBase()) { out = 'stale'; return out; } // never synced since versions existed: its copy is old
    if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new Error('offline');
    if (Covers.unreadable(data.books)) throw new Error('photos'); // never send cover: null over the server copy because IndexedDB failed
    const k = await L.deriveSync(s.code);
    const sent = L.withInlineCovers(data, covers); // photos go up inline, as in an export
    const body = await L.encryptText(k.key, JSON.stringify(sent));
    const headers = { Authorization: 'Bearer ' + k.token, ...(s.ver ? { 'If-Match': s.ver } : {}) };
    const r = await fetch(s.server + '/v/' + k.id, { method: 'PUT', headers, body, signal: AbortSignal.timeout(TIMEOUT) }); // a hung request must not keep busy set for ever
    status = r.status;
    if (r.status === 412) { out = 'stale'; return out; }
    if (!r.ok) throw new Error('status ' + r.status);
    const now = state(); // the reader may have turned sync off or changed it meanwhile
    if (now && now.code === s.code) { put({ ...now, lastOk: new Date().toISOString(), dirty: rev !== mark, error: null, ver: r.headers.get('ETag') || undefined }); keepBase(sent); }
    out = 'ok';
  } catch (e) {
    const now = state();
    if (now && now.code === s.code) put({ ...now, dirty: true, error: reason(e, status) });
  } finally {
    busy = false;
    tell();
    if (out === 'stale' && !merging) merge();
    if (again) { again = false; schedule(); }
  }
  return out;
}

// Both devices changed: fetch the server copy, merge it with this one against the last synced copy (L.mergeBlobs), put the
// result in place here and upload it. Resolves merged, later (a sheet or form is open), conflict (could not merge: nothing
// is replaced, sync waits), offline, off or error. A merge already running is shared.
let merging = null;
export const merge = () => (merging ??= mergeOnce().finally(() => { merging = null; tell(); }));
const stuck = () => { const s = state(); if (s) put({ ...s, conflict: true }); return 'conflict'; };
async function mergeOnce() {
  for (let round = 0; round < 3; round++) { // ponytail: a third device uploading in between every time gives up after 3 rounds
    const s = state();
    if (!s || s.paused) return 'off';
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
    if (Covers.unreadable(data.books)) return 'error';
    let ver, remote;
    try {
      const k = await L.deriveSync(s.code);
      const r = await fetch(s.server + '/v/' + k.id, { signal: AbortSignal.timeout(TIMEOUT) });
      if (r.status === 404) { const { conflict, ver: gone, ...rest } = state(); put({ ...rest, dirty: true }); return (await upload(true)) === 'ok' ? 'merged' : 'error'; } // no server copy: this one goes up
      if (!r.ok) return 'error';
      ver = r.headers.get('ETag');
      remote = JSON.parse(await L.decryptText(k.key, await r.arrayBuffer()));
    } catch { return 'error'; }
    if (L.validateBlob(remote)) return stuck();
    const mark = rev;
    const { blob, ok } = L.mergeBlobs(loadBase(), L.withInlineCovers(data, covers), remote);
    if (!ok) return stuck();
    if (!(await applyRemote(blob, () => rev === mark))) return 'later'; // a save meanwhile: the next try merges that too
    clearTimeout(timer); // applying saved and queued an upload; it goes now, naming the server version merged with
    keepBase(remote);
    const { conflict, ...rest } = state();
    put({ ...rest, ver, dirty: true, error: null });
    const up = await upload(true); // just merged with the server copy: send it even when the server gives no version
    if (up === 'ok') return 'merged';
    if (up !== 'stale') return 'error';
  }
  return stuck();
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

// ask for a newer server copy; take it when nothing here waits to upload. Never throws; resolves what happened:
// new (taken), same (nothing newer), later (a sheet or form is open), conflict, busy (an upload goes first), offline, off, error.
// A pull already running is shared, so a pull to refresh during the automatic one waits for its answer.
let pulling = null;
export const pull = () => (pulling ??= pullOnce().finally(() => { pulling = null; tell(); }));
async function pullOnce() {
  const s = state();
  if (!s || s.paused) return 'off';
  if (s.conflict) return merge(); // a merge that could not finish earlier: try again
  if (busy || (s.dirty && !s.ver)) return 'busy'; // dirty without a version: the upload goes first
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
  try {
    const k = await L.deriveSync(s.code);
    const r = await fetch(s.server + '/v/' + k.id, { headers: s.ver ? { 'If-None-Match': s.ver } : {}, signal: AbortSignal.timeout(TIMEOUT) });
    const ver = r.headers.get('ETag');
    if (r.status === 304 || r.status === 404) return 'same';
    if (r.status !== 200) return 'error';
    if (!ver || ver === s.ver) return 'same'; // an old Worker sends no version
    const mine = () => { const now = state(); return now && now.code === s.code ? now : null; };
    if (mine()?.dirty) return merge(); // both changed
    const blob = JSON.parse(await L.decryptText(k.key, await r.arrayBuffer()));
    if (L.validateBlob(blob) || !mine()) return 'error';
    if (mine().dirty) return 'busy';
    if (!(await applyRemote(blob, () => mine() && !mine().dirty))) return 'later'; // the next open or return to the app tries again
    clearTimeout(timer); // applying saved, which queued an upload of what the server already has
    put({ ...mine(), ver, dirty: false, lastOk: new Date().toISOString(), error: null });
    keepBase(blob);
    return 'new';
  } catch { return 'error'; } // offline, timeout or an unreadable copy: try again next time
}

// pull to refresh: send what waits, then look for a newer copy; resolves one line for the reader (null when sync is off)
const SAID = {
  new: 'Updated from your other device.', merged: 'Merged with your other device.', same: 'Up to date.', later: 'A newer copy comes in once you are done here.',
  busy: 'Still sending your last change. Try again in a moment.', offline: 'Offline. Try again when you are online.', error: 'Could not reach the server.',
};
export async function syncNow() {
  const s = state();
  if (!s) return null;
  if (s.dirty && !s.paused && !s.conflict && (await upload()) === 'stale') return SAID[await merge()] || status();
  const after = state();
  if (after?.error) return after.error;
  return SAID[await pull()] || status();
}

// app open, back to the screen and back online: send what is waiting, else look for a newer copy
// devices linked before merges existed have no base: when nothing waits, the data here is the server copy at ver. Called once
// the photos are loaded and before this open's first save (a book back from pause), which would mark the data as changed and
// leave the merge without a base
export function seedBase() {
  const s = state();
  if (s && !s.paused && !s.dirty && s.ver && !loadBase() && !Covers.unreadable(data.books)) keepBase(L.withInlineCovers(data, covers));
}

export function start() {
  const retry = () => { const s = state(); if (s?.conflict) merge(); else if (s?.dirty) upload(); else if (!document.hidden) pull(); };
  addEventListener('online', retry);
  // visible: retry what failed or pull; hidden: send a pending change now, the 10 s timer may never fire in the background
  document.addEventListener('visibilitychange', retry);
  setTimeout(retry, OPEN_DELAY);
}

// the reader chose to upload what is here after a reset
export function resume() {
  const s = state();
  if (!s) return;
  const { paused, ...rest } = s;
  put({ ...rest, dirty: true });
  upload(true);
}

// turn sync on for this server: new code, first upload; returns the new state
export function turnOn(server) {
  const s = { server, code: L.makeCode(), lastOk: null, dirty: true, error: null };
  put(s);
  upload(true);
  return s;
}
export function turnOff() { clearTimeout(timer); try { localStorage.removeItem(SYNC); localStorage.removeItem(BASE); } catch { /* nothing to remove */ } }

// after a restore: this phone now matches the copy under this key
export function adopt(server, code, ver, blob) {
  clearTimeout(timer);
  put({ server, code, lastOk: new Date().toISOString(), dirty: false, error: null, ...(ver ? { ver } : {}) });
  if (blob) keepBase(blob);
}

// download and decrypt the copy for a sync key: {text} or {error}; never throws
export async function fetchCopy({ server, code }) {
  let r;
  try {
    const k = await L.deriveSync(code);
    r = await fetch(server + '/v/' + k.id, { signal: AbortSignal.timeout(TIMEOUT) });
    if (r.status === 404) return { error: 'No copy was found for that sync key.' };
    if (!r.ok) return { error: 'The server answered ' + r.status + '.' };
    try { return { text: await L.decryptText(k.key, await r.arrayBuffer()), ver: r.headers.get('ETag') }; } catch { return { error: 'The copy could not be decrypted with that code.' }; }
  } catch { return { error: 'Could not reach the server.' }; }
}

export function status(now = Date.now()) {
  const s = state();
  if (!s) return '';
  if (s.paused) return 'Sync is paused: the data on this phone was reset. Link this device again to get it back, or resume to upload what is here now.';
  if (s.conflict) return 'The changes on this device and another one could not be merged. Nothing was overwritten; sync tries again when the app opens.';
  const last = s.lastOk ? 'Last synced ' + L.syncAgo(s.lastOk, now) + '.' : 'Not synced yet.';
  return s.error ? last + ' Uploads are failing: ' + s.error : last;
}
