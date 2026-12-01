import * as L from './logic.js';

// --- storage: one JSON blob, everything else is derived ---

const KEY = 'reading-tracker';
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

let data = load();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    alert('Could not save: ' + e.message);
  }
};

// --- small helpers ---

const today = () => L.localDate(new Date());
const yesterday = () => L.addDays(today(), -1);
let sel = L.preselectDate(today(), new Date().getHours()); // date the next save applies to
let flash = null; // {id, text} shown once on a book card after a save

const app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const fmt = (d, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(d + 'T12:00:00').toLocaleDateString('en-GB', opts);
const dayName = (d) => (d === today() ? 'today' : d === yesterday() ? 'yesterday' : fmt(d));
const dayShort = (d) => (d === today() ? 'today' : d === yesterday() ? 'yesterday' : fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }));
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
const int = (s) => (/^[0-9]+$/.test(String(s).trim()) ? Number(s) : NaN);
const find = (id) => data.books.find((b) => b.id === id);
const pct = (book) => Math.round((100 * L.currentPage(data, book)) / book.totalPages);

const stars = (book) =>
  '<span class="stars" role="group" aria-label="Rating">' +
  [1, 2, 3, 4, 5]
    .map((n) => `<button type="button" data-act="rate" data-id="${book.id}" data-n="${n}" aria-pressed="${book.rating === n}" class="${n <= (book.rating || 0) ? 'on' : ''}" aria-label="${plural(n, 'star')}">★</button>`)
    .join('') +
  '</span>';

// --- screens ---

function home() {
  const days = L.pagesByDay(data);
  const s = L.currentStreak(days, today());
  const t = L.totals(days, today());
  const books = L.readingBooks(data);
  const streak = s.count
    ? `<p class="streak"><span aria-hidden="true">🔥</span> <b>${s.count}</b> day streak${s.nudge ? ' <small>· log yesterday to keep it</small>' : ''}</p>`
    : '<p class="streak none">No streak yet. Log some pages to start one.</p>';
  const other = sel !== today() && sel !== yesterday();
  // ponytail: transparent native date input over a label, so iOS opens its own picker; no custom calendar
  const dates = `<div class="dates" role="group" aria-label="Day to log">
      <button type="button" data-act="date" data-date="${yesterday()}" aria-pressed="${sel === yesterday()}">Yesterday</button>
      <button type="button" data-act="date" data-date="${today()}" aria-pressed="${sel === today()}">Today</button>
      <label class="other${other ? ' on' : ''}"><span>${other ? dayShort(sel) : 'Other…'}</span><input type="date" data-act="pick" aria-label="Other day" max="${today()}" value="${sel}"></label>
    </div>`;
  const cards = books.map((b) => {
    const cur = L.currentPage(data, b);
    return `<article class="card">
      <h2><a href="#/book/${b.id}">${esc(b.title)}</a></h2>
      <div class="prog"><progress max="${b.totalPages}" value="${cur}" aria-label="Progress"></progress><span>${pct(b)}%</span></div>
      <p class="pos">page ${cur} / ${b.totalPages} · ${b.totalPages - cur} left</p>
      <form data-act="log" data-id="${b.id}" novalidate>
        <input name="page" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="I'm on page" aria-label="I'm on page">
        <button>Save · ${dayShort(sel)}</button>
      </form>
      <p class="msg ${flash?.id === b.id ? 'ok' : ''}" role="status">${flash?.id === b.id ? esc(flash.text) : ''}</p>
    </article>`;
  }).join('');
  flash = null;
  return `${streak}
    ${books.length ? dates + cards : '<p class="empty">No books in progress.</p>'}
    <p class="center"><a class="btn" href="#/add">+ Add book</a></p>
    <p class="totals">Today: <b>${plural(t.today, 'page')}</b> · This week: <b>${t.week}</b></p>`;
}

function addBook() {
  return `<h1>Add book</h1>
    <form data-act="add" class="stack" novalidate>
      <label>Title <input name="title" autocomplete="off" required></label>
      <label>Total pages <input name="totalPages" inputmode="numeric" pattern="[0-9]*" autocomplete="off" required></label>
      <label><span>Current page <small>(optional, if already started)</small></span> <input name="startPage" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="0"></label>
      <p class="msg" role="alert"></p>
      <div class="row"><a class="btn quiet" href="#/">Cancel</a><button>Add</button></div>
    </form>`;
}

function shelfScreen() {
  const groups = L.shelf(data);
  const abandoned = data.books.filter((b) => b.status === 'abandoned');
  const finished = groups.map((g) => `<h2 class="year">${g.year}: ${plural(g.books.length, 'book')}</h2>` +
    g.books.map(({ book, startedOn, days }) => `<article class="card">
        <h2><a href="#/book/${book.id}">${esc(book.title)}</a></h2>
        ${stars(book)}
        <p class="meta">Finished ${fmt(book.finishedOn)} · started ${fmt(startedOn)} · ${plural(days, 'day')}</p>
      </article>`).join('')).join('');
  return `<h1>Shelf</h1>
    ${finished || '<p class="empty">No finished books yet.</p>'}
    ${abandoned.length ? '<h2 class="year">Abandoned</h2>' + abandoned.map((b) => `<article class="card">
        <h2><a href="#/book/${b.id}">${esc(b.title)}</a></h2>
        <p class="meta">Stopped at page ${L.currentPage(data, b)} / ${b.totalPages}</p>
        <button type="button" class="quiet" data-act="resume" data-id="${b.id}">Resume</button>
      </article>`).join('') : ''}`;
}

function chart(series) {
  const max = Math.max(1, ...series.map((x) => x.pages));
  const bars = series.map((x, i) => {
    const h = x.pages ? Math.max(2, (x.pages / max) * 90) : 1;
    return `<rect x="${i * 10 + 1}" y="${100 - h}" width="8" height="${h}" rx="1.5" class="${x.pages ? '' : 'zero'}"><title>${fmt(x.date)}: ${plural(x.pages, 'page')}</title></rect>`;
  }).join('');
  const total = series.reduce((n, x) => n + x.pages, 0);
  return `<figure>
      <svg viewBox="0 0 300 100" role="img" aria-label="Pages per day, last 30 days: ${total} pages in total, best day ${max === 1 && !total ? 0 : max}">${bars}</svg>
      <figcaption><span>${fmt(series[0].date, { day: 'numeric', month: 'short' })}</span><span>best day: ${total ? max : 0}</span><span>today</span></figcaption>
    </figure>`;
}

function stats() {
  const days = L.pagesByDay(data);
  const t = L.totals(days, today());
  return `<h1>Stats</h1>
    <h2 class="year">Pages per day, last 30 days</h2>
    ${chart(L.lastDays(days, today()))}
    <dl class="grid">
      <div><dt>Today</dt><dd>${t.today}</dd></div>
      <div><dt>This week</dt><dd>${t.week}</dd></div>
      <div><dt>This month</dt><dd>${t.month}</dd></div>
      <div><dt>All time</dt><dd>${t.all}</dd></div>
      <div><dt>Current streak</dt><dd>${L.currentStreak(days, today()).count}</dd></div>
      <div><dt>Longest streak</dt><dd>${L.longestStreak(days)}</dd></div>
    </dl>
    <h2 class="year">Backup</h2>
    <p class="meta">Your data lives only on this phone. Export it now and then and keep the file somewhere safe.</p>
    <div class="row">
      <button type="button" class="quiet" data-act="export">Export</button>
      <label class="btn quiet">Import<input type="file" accept="application/json,.json" data-act="import" hidden></label>
    </div>
    <p class="msg" id="backup-msg" role="alert"></p>`;
}

function detail(id) {
  const b = find(id);
  if (!b) return '<p class="empty">Book not found.</p><p class="center"><a class="btn" href="#/">Back</a></p>';
  const log = L.bookLog(data, b).reverse();
  const state = b.status === 'finished'
    ? `<p class="meta">Finished ${fmt(b.finishedOn)}</p>${stars(b)}`
    : `<p class="meta">${b.status === 'abandoned' ? 'Abandoned at' : 'On'} page ${L.currentPage(data, b)} / ${b.totalPages} (${pct(b)}%)</p>`;
  const actions = {
    reading: `<button type="button" data-act="finish" data-id="${b.id}">Mark finished</button>
      <button type="button" class="quiet" data-act="abandon" data-id="${b.id}">Abandon</button>`,
    abandoned: `<button type="button" data-act="resume" data-id="${b.id}">Resume</button>`,
    finished: '',
  }[b.status];
  return `<p><a href="${b.status === 'reading' ? '#/' : '#/shelf'}">‹ Back</a></p>
    <h1>${esc(b.title)}</h1>
    ${state}
    <div class="row">${actions}</div>
    <details class="edit"><summary>Edit title or pages</summary>
    <form data-act="edit" data-id="${b.id}" class="stack" novalidate>
      <label>Title <input name="title" autocomplete="off" value="${esc(b.title)}" required></label>
      <label>Total pages <input name="totalPages" inputmode="numeric" pattern="[0-9]*" autocomplete="off" value="${b.totalPages}" required></label>
      <p class="msg" role="alert"></p>
      <div class="row"><button class="quiet">Save changes</button></div>
    </form>
    </details>
    <h2 class="year">Log</h2>
    ${log.length ? `<table>
      <thead><tr><th>Day</th><th>Page</th><th>Read</th><th></th></tr></thead>
      <tbody>${log.map((r) => `<tr><td>${fmt(r.date)}</td><td>${r.page}</td><td>+${r.read}</td>
        <td><button type="button" class="x" data-act="del-entry" data-id="${b.id}" data-date="${r.date}" aria-label="Delete entry for ${fmt(r.date)}">×</button></td></tr>`).join('')}</tbody>
    </table>` : '<p class="meta">Nothing logged yet.</p>'}
    <p class="center"><button type="button" class="danger" data-act="del-book" data-id="${b.id}">Delete book</button></p>`;
}

function render() {
  const [, route = '', id] = location.hash.split('/');
  const screen = { '': home, add: addBook, shelf: shelfScreen, stats, book: () => detail(id) }[route] || home;
  // keep half-typed page numbers when the screen rebuilds (date tap, coming back to the app)
  const typed = {};
  for (const f of app.querySelectorAll('form[data-act=log]')) typed[f.dataset.id] = f.page.value;
  app.innerHTML = screen();
  for (const f of app.querySelectorAll('form[data-act=log]')) if (typed[f.dataset.id]) f.page.value = typed[f.dataset.id];
  const tab = { '': '#/', shelf: '#/shelf', stats: '#/stats' }[route];
  for (const a of document.querySelectorAll('nav a')) a.toggleAttribute('aria-current', a.getAttribute('href') === tab);
}

// --- finish dialog (also collects the optional rating) ---

const dlg = document.getElementById('finish');
function askFinished(book, date) {
  const f = dlg.querySelector('form');
  f.reset();
  dlg.dataset.id = book.id;
  dlg.querySelector('h2').textContent = 'Finished "' + book.title + '"?';
  f.date.max = today();
  f.date.value = date;
  dlg.showModal();
}
// method="dialog" closes the dialog by itself; this only records the answer
dlg.querySelector('form').addEventListener('submit', (e) => {
  const b = find(dlg.dataset.id);
  if (e.submitter?.value !== 'yes' || !b) return;
  const f = e.target;
  b.status = 'finished';
  b.finishedOn = f.date.value && f.date.value <= today() ? f.date.value : today();
  b.rating = int(f.rating.value) || null;
  save();
  render();
});

// --- actions ---

const setMsg = (el, text) => { const m = el.querySelector('.msg'); m.className = 'msg'; m.textContent = text; };

const submit = {
  log(form, book) {
    const page = int(form.page.value);
    const err = L.validatePage(data, book, sel, page, today());
    if (err) return setMsg(form.parentElement, err);
    data = L.upsertEntry(data, book.id, sel, page);
    save();
    form.page.value = '';
    const read = L.bookLog(data, book).find((r) => r.date === sel).read;
    flash = { id: book.id, text: 'Saved for ' + dayName(sel) + ': +' + plural(read, 'page') };
    render();
    if (page === book.totalPages) askFinished(find(book.id), sel);
  },
  add(form) {
    const fields = { title: form.title.value.trim(), totalPages: int(form.totalPages.value), startPage: form.startPage.value.trim() ? int(form.startPage.value) : 0 };
    const err = L.validateBook(fields);
    if (err) return setMsg(form, err);
    data.books.push({ id: crypto.randomUUID(), ...fields, status: 'reading', finishedOn: null, rating: null, createdOn: today() });
    save();
    location.hash = '#/';
  },
  edit(form, book) {
    const fields = { title: form.title.value.trim(), totalPages: int(form.totalPages.value), startPage: book.startPage };
    const err = L.validateBook(fields, L.currentPage(data, book));
    if (err) return setMsg(form, err);
    Object.assign(book, fields);
    save();
    render();
  },
};

const click = {
  date(el) { sel = el.dataset.date; render(); },
  rate(el, book) { const n = Number(el.dataset.n); book.rating = book.rating === n ? null : n; save(); render(); },
  finish(el, book) { askFinished(book, L.entriesOf(data, book.id).at(-1)?.date ?? today()); },
  abandon(el, book) { book.status = 'abandoned'; save(); location.hash = '#/'; },
  resume(el, book) { book.status = 'reading'; save(); location.hash = '#/'; },
  'del-entry'(el, book) {
    data.entries = data.entries.filter((e) => !(e.bookId === book.id && e.date === el.dataset.date));
    save();
    render();
  },
  'del-book'(el, book) {
    if (!confirm('Delete "' + book.title + '" and everything logged for it?')) return;
    data.books = data.books.filter((b) => b.id !== book.id);
    data.entries = data.entries.filter((e) => e.bookId !== book.id);
    save();
    location.hash = book.status === 'reading' ? '#/' : '#/shelf';
  },
  async export() {
    const name = 'reading-tracker-' + today() + '.json';
    const file = new File([JSON.stringify(data, null, 2)], name, { type: 'application/json' });
    // iOS home-screen apps handle the share sheet (Save to Files) better than a download link.
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); } catch (e) { if (e.name !== 'AbortError') alert('Export failed: ' + e.message); }
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  },
};

async function importFile(input) {
  const msg = document.getElementById('backup-msg');
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  let blob, err;
  try { blob = JSON.parse(await file.text()); } catch { err = 'That file is not a Reading Tracker export.'; }
  err ||= L.validateBlob(blob);
  if (err) { msg.className = 'msg'; msg.textContent = err + ' Nothing was changed.'; return; }
  if (!confirm('Replace everything in the app with ' + plural(blob.books.length, 'book') + ' and ' + blob.entries.length + (blob.entries.length === 1 ? ' entry' : ' entries') + ' from this file?')) return;
  data = { version: 1, books: blob.books, entries: blob.entries };
  save();
  render();
  const done = document.getElementById('backup-msg'); // render() replaced the old node
  done.className = 'msg ok';
  done.textContent = 'Imported.';
}

document.addEventListener('submit', (e) => {
  const act = e.target.dataset.act;
  if (!submit[act]) return; // the finish dialog submits natively
  e.preventDefault();
  submit[act](e.target, find(e.target.dataset.id));
});
document.addEventListener('click', (e) => {
  if (e.target.dataset?.act === 'pick') try { e.target.showPicker(); } catch { /* iOS opens it natively */ }
  const el = e.target.closest('button[data-act]');
  if (el && click[el.dataset.act]) click[el.dataset.act](el, find(el.dataset.id));
});
document.addEventListener('change', (e) => {
  if (e.target.dataset.act === 'import') importFile(e.target);
  if (e.target.dataset.act === 'pick') {
    const v = e.target.value;
    sel = v && v <= today() ? v : today();
    render();
  }
});
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });

// Reopening after a while (next morning): pick the likely day again and refresh "today".
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (Date.now() - hiddenAt < 5 * 60 * 1000) return;
  sel = L.preselectDate(today(), new Date().getHours());
  if (!location.hash.startsWith('#/add')) render();
});

render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
