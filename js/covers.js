import * as L from './logic.js';

// Cover photos: IndexedDB, one object store, key = book id, value = the data URL string. The map holds them all in memory
// so screens stay synchronous (ui.js cover() reads it). The blob keeps only L.COVER_MARK. A photo is never dropped:
// when it cannot be written it stays inline in the blob.
const DB = 'reading-tracker-covers', STORE = 'covers', LIMIT = 3000; // ms to wait for IndexedDB before starting without it

export const map = new Map();
// io.db is null until IndexedDB opened; exported so the browser checks can simulate a failure
export const io = { db: null };

const wait = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const finished = (tx) => new Promise((ok, no) => { tx.oncomplete = ok; tx.onerror = tx.onabort = () => no(tx.error || new Error('aborted')); });

const open = () => new Promise((ok, no) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => ok(r.result);
  r.onerror = r.onblocked = () => no(r.error || new Error('blocked'));
});

// write one photo; resolves only after the transaction completed, so the caller may then trust it. Throws on any failure.
export async function put(id, url) {
  if (!io.db) throw new Error('no cover storage');
  const tx = io.db.transaction(STORE, 'readwrite');
  tx.objectStore(STORE).put(url, id);
  await finished(tx);
  map.set(id, url);
}

// true when photos are in the blob as markers but IndexedDB could not be read this session: the map is empty because of the failure,
// not because the photos are gone, so an upload or export now would silently drop them. (A missing entry with a working IndexedDB is not this.)
export const unreadable = (books) => !io.db && books.some((b) => b.cover === L.COVER_MARK);

// delete photos, best effort: a leftover entry is harmless
export async function remove(...ids) {
  for (const id of ids) map.delete(id);
  try {
    const tx = io.db.transaction(STORE, 'readwrite');
    for (const id of ids) tx.objectStore(STORE).delete(id);
    await finished(tx);
  } catch { /* ponytail: an orphan entry costs a few KB */ }
}

// delete every photo (Delete all data), best effort like remove
export async function clear() {
  map.clear();
  try {
    const tx = io.db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).clear();
    await finished(tx);
  } catch { /* ponytail: an orphan entry costs a few KB */ }
}

// keep only the photos of these book ids (after an import or restore has been saved)
export async function prune(ids) {
  const keep = new Set(ids);
  await remove(...[...map.keys()].filter((id) => !keep.has(id)));
}

// move the inline photos of these books to IndexedDB: write, confirm, then swap in the marker. A failure keeps that one inline.
// Returns true when any book changed.
async function move(books) {
  let moved = false;
  for (const b of books) {
    if (!L.isInlineCover(b.cover)) continue;
    try { await put(b.id, b.cover); b.cover = L.COVER_MARK; moved = true; } catch { /* stays inline, tried again next time */ }
  }
  return moved;
}

// app start: open, load every photo into the map, migrate inline photos. Resolves true when the blob changed (caller saves).
// Never throws and never waits longer than LIMIT: without IndexedDB the app starts with generated covers and inline photos.
export async function init(books) {
  try {
    const load = (async () => {
      const d = await open();
      const s = d.transaction(STORE).objectStore(STORE);
      const [keys, values] = await Promise.all([wait(s.getAllKeys()), wait(s.getAll())]);
      return { d, keys, values };
    })();
    const got = await Promise.race([load, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), LIMIT))]);
    io.db = got.d;
    got.keys.forEach((k, i) => map.set(k, got.values[i]));
  } catch { return false; }
  return move(books);
}

// an imported or restored blob: its inline photos go to IndexedDB first. A marker in a file is not trusted (exports inline them).
export async function adopt(books) {
  for (const b of books) if (b.cover === L.COVER_MARK) b.cover = null;
  await move(books);
}
