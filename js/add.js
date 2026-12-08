import * as L from './logic.js';
import { data, save } from './store.js';
import { today, html, int, find, cover, setMsg, view, plural } from './ui.js';
import * as Covers from './covers.js';
import { GENRES, SOURCES } from './lists.js';

// One form for #/add and #/edit/<id>. The shrunk cover photo is held here until Save.
const FORMATS = [['paper', 'Paperback'], ['ebook', 'E-book'], ['audio', 'Audiobook']];
const kind = (format) => (format === 'audio' ? 'time' : 'pages');

const opts = (list, cur) => ['', ...list, ...(cur && !list.includes(cur) ? [cur] : [])]
  .map((v) => html`<option value="${v}"${v === cur ? ' selected' : ''}>${v || 'None'}</option>`);
const coverPreview = (title) => cover({ title: title || 'Title', cover: view.draftCover }, 'l');
const time = (name, label, mins, hidden) => html`<div class="tm field" role="group" aria-label="${label}"${hidden}><span class="lab">${label}</span>
  <div class="dur"><input name="${name}h" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" aria-label="${label} hours" placeholder="0" value="${mins == null ? '' : Math.floor(mins / 60)}"><span>h</span>
  <input name="${name}m" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" aria-label="${label} minutes" placeholder="0" value="${mins == null ? '' : mins % 60}"><span>min</span></div></div>`;

export function addBook(id) {
  const b = id ? find(id) : null;
  if (id && !b) return html`<p class="empty">Book not found.</p><p class="center"><a class="btn" href="#/">Back</a></p>`;
  view.draftCover = b ? L.coverSrc(b, Covers.map) : null;
  view.draftEdited = false;
  view.lookupHits = [];
  const format = b?.format ?? 'paper', k = kind(format);
  const locked = !!b && L.entriesOf(data, b.id).length > 0; // pages and minutes cannot swap once positions are logged; paper and e-book both count pages
  const hide = (want) => (k === want ? '' : ' hidden');
  return html`<h1>${b ? 'Edit book' : 'Add book'}</h1>
    ${b ? '' : lookupForm()}
    <form data-act="${b ? 'edit' : 'add'}" data-id="${b?.id ?? ''}" data-kind="${k}" class="stack bookform" novalidate>
      <label>Title <input name="title" autocomplete="off" value="${b?.title ?? ''}" required></label>
      <label>Author <input name="author" autocomplete="off" value="${b?.author ?? ''}" required></label>
      <div class="field"><span class="lab">Cover <small>(optional)</small></span>
        <div class="coverpick"><span id="cover-prev">${coverPreview(b?.title)}</span>
          <div class="stack"><label class="btn quiet filebtn">Choose photo<input type="file" name="photo" accept="image/*" data-act="cover-file" aria-label="Choose a cover photo"></label>
          <button type="button" class="quiet" data-act="cover-remove" ${view.draftCover ? '' : 'hidden'}>Remove photo</button></div></div></div>
      <div class="field" role="radiogroup" aria-label="Format"><span class="lab">Format</span>
        <div class="seg three">${FORMATS.map(([v, t]) => html`<label><input type="radio" name="format" value="${v}" data-act="format"${v === format ? ' checked' : ''}${locked && kind(v) !== k ? ' disabled' : ''}><span>${t}</span></label>`)}</div>
        ${locked ? html`<small>${k === 'time' ? 'An audiobook cannot change to pages once listening is logged.' : 'Paper and e-book can swap; an audiobook cannot, once reading is logged.'}</small>` : ''}</div>
      <label class="pg"${hide('pages')}>Total pages <input name="totalPages" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" value="${k === 'pages' && b ? b.totalPages : ''}"></label>
      ${time('total', 'Total duration', k === 'time' && b ? b.totalPages : null, hide('time'))}
      ${b ? '' : html`<label class="pg"${hide('pages')}><span>Current page <small>(optional, if already started)</small></span> <input name="startPage" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" placeholder="0"></label>
      ${time('start', 'Current position', null, hide('time'))}
      <label><span>Finish by <small>(optional)</small></span> <input type="date" name="target" min="${today()}"></label>`}
      <details class="more"><summary>More options <small>Genre, Series, Source</small></summary>
        <div class="stack">
          <label>Genre <select name="genre">${opts(GENRES, b?.genre ?? '')}</select></label>
          <div class="seriesrow"><label>Series <input name="seriesName" autocomplete="off" value="${b?.series?.name ?? ''}"></label>
            <label>No. <input name="seriesNo" inputmode="decimal" autocomplete="off" value="${b?.series?.no ?? ''}"></label></div>
          <label>Source <select name="source">${opts(SOURCES, b?.source ?? '')}</select></label>
        </div></details>
      <p class="msg" role="alert"></p>
      <div class="row"><a class="btn quiet" href="${b ? '#/book/' + b.id : '#/'}">Cancel</a><button>${b ? 'Save' : 'Add'}</button></div>
    </form>`;
}

const refreshCover = (form) => {
  form.querySelector('#cover-prev').innerHTML = String(coverPreview(form.title.value.trim()));
  form.querySelector('[data-act=cover-remove]').hidden = !view.draftCover;
};

// switching between pages and duration clears the totals: the numbers mean different things
export function formatChanged(form) {
  const k = kind(form.querySelector('[name=format]:checked')?.value);
  if (form.dataset.kind !== k) {
    form.dataset.kind = k;
    for (const i of form.querySelectorAll('.pg input, .tm input')) i.value = '';
  }
  for (const el of form.querySelectorAll('.pg')) el.hidden = k !== 'pages';
  for (const el of form.querySelectorAll('.tm')) el.hidden = k !== 'time';
}

// shrink on the device: 240px wide JPEG at quality 0.7 (about 15-25 KB), never enlarged
const shrink = (file) => new Promise((done, fail) => {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const w = Math.min(240, img.naturalWidth), h = Math.round((img.naturalHeight * w) / img.naturalWidth);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = 'white'; g.fillRect(0, 0, w, h); // JPEG has no transparency (image data, not a UI colour)
    g.drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(url);
    done(c.toDataURL('image/jpeg', 0.7));
  };
  img.onerror = () => { URL.revokeObjectURL(url); fail(new Error('not an image')); };
  img.src = url;
});

export async function pickCover(input) {
  const form = input.form, file = input.files[0];
  if (!file) return;
  try { view.draftCover = await shrink(file); view.draftEdited = true; } catch { setMsg(form, 'That photo could not be read. The generated cover stays.'); return; } finally { input.value = ''; }
  setMsg(form, '');
  refreshCover(form);
}
export function removeCover(form) { view.draftCover = null; view.draftEdited = true; refreshCover(form); }

export async function saveBook(form, book) {
  if (form.dataset.busy) return; // a second tap while the photo is being stored
  if (coverLoad) { // a looked-up cover is still on its way: wait (bounded by the 8 s limit), then save with or without it
    const btn = form.querySelector('.row button'), was = btn.textContent;
    form.dataset.busy = '1'; btn.textContent = 'Adding…';
    await coverLoad;
    delete form.dataset.busy; btn.textContent = was;
    if (!form.isConnected) return; // the reader left (Cancel, a tab) while it waited: add nothing
  }
  const val = (n) => form.elements[n].value.trim();
  const format = form.querySelector('[name=format]:checked')?.value ?? 'paper';
  const dur = (p) => { const h = int(val(p + 'h') || '0'), m = int(val(p + 'm') || '0'); return Number.isNaN(h) || Number.isNaN(m) || m > 59 ? NaN : h * 60 + m; };
  const audio = format === 'audio';
  const no = val('seriesNo'), name = val('seriesName');
  const fields = {
    title: val('title'), author: val('author'), format,
    totalPages: audio ? dur('total') : int(val('totalPages')),
    startPage: book ? (kind(book.format) === kind(format) ? book.startPage : 0) : audio ? dur('start') : (val('startPage') ? int(val('startPage')) : 0),
  };
  const err = L.validateBook(fields, book ? L.currentPage(data, book) : 0, true) || (no && !name ? 'Enter the series name.' : null);
  if (err) return setMsg(form, err);
  const target = book ? '' : val('target'); // only the add form has it; an edit keeps the book's own
  const targetErr = L.validateTarget(target, today());
  if (targetErr) return setMsg(form, targetErr);
  const id = book?.id ?? crypto.randomUUID();
  // an untouched cover stays as it is; a new photo goes to IndexedDB first and the blob keeps the marker, inline only if that fails
  let cv = book?.cover ?? null;
  if (view.draftEdited) {
    cv = view.draftCover;
    if (view.draftCover) {
      form.dataset.busy = '1';
      try { await Covers.put(id, view.draftCover); cv = L.COVER_MARK; } catch { /* stays inline: never lose the photo */ }
      delete form.dataset.busy;
    }
  }
  const more = { genre: val('genre'), series: name ? { name, no: /^[0-9]+$/.test(no) ? Number(no) : no } : null, source: val('source'), cover: cv };
  if (book) {
    Object.assign(book, fields, more);
    if (save() && view.draftEdited && !view.draftCover) Covers.remove(book.id);
    location.hash = '#/book/' + book.id;
  } else {
    data.books.push(L.newBook({ id, ...fields, ...more, ...(target ? { target } : {}), createdOn: today() }));
    save();
    location.hash = '#/';
  }
}

// --- book lookup (add form only): search Open Library, pick a row to fill the form ---
// Only the typed query leaves the phone: no cookies, no referrer, nothing from the reader's data. sw.js ignores other origins,
// so these answers and covers are never cached. One request at a time: a new search or a pick cancels the one in flight.
const SEARCH = 'https://openlibrary.org/search.json', COVERS = 'https://covers.openlibrary.org/b/id/';
const FIELDS = 'key,title,author_name,first_publish_year,number_of_pages_median,cover_i,editions,editions.key,editions.title,editions.cover_i'; // editions: the one matching the query (Open Library leaves it empty unless key is asked for too)
const NET = { credentials: 'omit', referrerPolicy: 'no-referrer' }, WAIT = 8000;
let current = null; // AbortController of the search or cover download in flight
let coverLoad = null; // the pick's follow-up (edition pages, then cover), so Add waits for it (at most WAIT each) instead of saving without it

const lookupForm = () => html`<form data-act="lookup" role="search" class="lookup" novalidate>
      <label for="lookup-q" class="lab">Look up <small>(optional: title, author or ISBN)</small></label>
      <div class="lookrow"><input id="lookup-q" type="search" name="q" autocomplete="off" enterkeyhint="search"><button class="quiet">Search</button></div>
      <p id="lookup-msg" class="lookmsg" role="status"></p><div id="lookup-list" class="hits"></div>
    </form>`;
const hitRow = (h, i) => html`<button type="button" class="card hit" data-act="lookup-pick" data-i="${i}">${h.coverId
  ? html`<span class="cover photo" aria-hidden="true"><img src="${COVERS + h.coverId}-S.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"></span>`
  : cover({ title: h.title, cover: null })}<span class="hitbody"><b>${h.title}</b><small>${[h.author, h.year, h.pages ? plural(h.pages, 'page') : null].filter(Boolean).join(' · ')}</small></span></button>`;
const lookupMsg = (t) => { const m = document.getElementById('lookup-msg'); if (m) m.textContent = t; };
const showHits = (hits) => {
  view.lookupHits = hits;
  const list = document.getElementById('lookup-list');
  if (list) list.innerHTML = String(hits.length ? html`${hits.map(hitRow)}<small class="src">From Open Library</small>` : '');
};
// start a request with the shared cancel and an 8 s limit that also covers reading the body. Each caller keeps its own controller,
// so a request replaced by a newer one is recognised as stale however it fails.
// ponytail: the timer is never cleared; aborting a request that already finished does nothing.
function start(url) {
  current?.abort();
  const ctl = current = new AbortController();
  setTimeout(() => ctl.abort(), WAIT);
  return { ctl, res: fetch(url, { ...NET, signal: ctl.signal }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r; }) };
}
const stale = (ctl, form) => current !== ctl || !form.isConnected;

export async function lookup(form) {
  const q = form.q.value.trim();
  showHits([]);
  if (!q) { current?.abort(); current = null; return lookupMsg('Type a title, author or ISBN.'); }
  form.q.blur(); // the keyboard goes down, so the results under the field are in view
  if (!navigator.onLine) { current?.abort(); current = null; return lookupMsg('Looking up needs a connection. You can type the details below.'); }
  lookupMsg('Searching…');
  const { ctl, res } = start(SEARCH + '?' + new URLSearchParams({ q, limit: '8', fields: FIELDS }));
  let hits = null;
  try { hits = L.lookupHits(await (await res).json()); } catch { /* network error, timeout, HTTP error or bad JSON: one message */ }
  if (stale(ctl, form)) return; // a newer search or a pick took over, or the form is gone
  current = null;
  if (!hits) return lookupMsg('The search did not work. Check the connection or type the details below.');
  if (!hits.length) return lookupMsg('No books found. You can type the details below.');
  lookupMsg(plural(hits.length, 'book') + ' found. Tap one to fill in the form.');
  showHits(hits);
}

// fill title, author and (page formats only) total pages, then fetch the cover through the same shrink as a chosen photo
export async function pickHit(el) {
  const hit = view.lookupHits[Number(el.dataset.i)], form = document.querySelector('form.bookform');
  if (!hit || !form) return;
  form.elements.title.value = hit.title;
  form.elements.author.value = hit.author;
  if (form.dataset.kind === 'pages' && hit.pages) form.elements.totalPages.value = hit.pages;
  showHits([]); lookupMsg('');
  const said = (t) => { setMsg(form, t); form.querySelector('.msg').classList.add('ok'); };
  said('Filled in. Check the details.');
  refreshCover(form); // the generated cover follows the new title
  const pages = form.dataset.kind === 'pages' && hit.edition; // audiobooks hold minutes: no edition page count
  if (!hit.coverId && !pages) return;
  const load = coverLoad = (async () => { if (pages) await editionPages(form, hit.edition); if (hit.coverId) await fetchCover(form, hit.coverId); })();
  await load;
  if (coverLoad === load) coverLoad = null;
}

// the matched edition's own page count replaces the work's median; none, or a failure, keeps the median
// ponytail: a total typed in the moment before the answer arrives is overwritten; the request is quick
async function editionPages(form, key) {
  const { ctl, res } = start('https://openlibrary.org' + key + '.json');
  let pages = null;
  try { pages = L.editionPages(await (await res).json()); } catch { /* keeps the median already filled */ }
  if (stale(ctl, form)) return;
  current = null;
  if (pages && form.dataset.kind === 'pages') form.elements.totalPages.value = pages;
}

async function fetchCover(form, coverId) {
  const { ctl, res } = start(COVERS + coverId + '-L.jpg?default=false');
  let url = null;
  try { url = await shrink(await (await res).blob()); } catch { /* the cover is optional: the message below */ }
  if (stale(ctl, form)) return;
  current = null;
  if (!url) return setMsg(form, 'Filled in. The cover could not be loaded; the book can be added without it.');
  view.draftCover = url; view.draftEdited = true;
  refreshCover(form);
}

export const actions = { 'cover-remove'(el) { removeCover(el.form); }, 'lookup-pick': pickHit };
export const submits = { add: saveBook, edit: saveBook, lookup };
export const changes = { format(el) { formatChanged(el.form); }, 'cover-file': pickCover };
