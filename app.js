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
let flash = null; // text shown once on home after a save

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
  const strip = `<dl class="strip">${[['Today', t.today], ['This week', t.week], ['This month', t.month]]
    .map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  const week = `<ol class="week" aria-label="Last 7 days">${L.lastDays(days, today(), 7).map(({ date, pages }) => {
    const cls = pages ? 'on' : date === yesterday() ? 'due' : date === today() ? 'now' : '';
    return `<li class="${cls}" aria-label="${fmt(date, { weekday: 'long', day: 'numeric', month: 'short' })}: ${plural(pages, 'page')}"><span>${pages || ''}</span><small>${fmt(date, { weekday: 'narrow' })}</small></li>`;
  }).join('')}</ol>`;
  const rows = books.map((b) => {
    const cur = L.currentPage(data, b);
    return `<button type="button" class="book" data-act="open-log" data-id="${b.id}">
      <span class="t">${esc(b.title)}</span><span class="p">${pct(b)}%</span>
      <progress max="${b.totalPages}" value="${cur}" aria-hidden="true"></progress>
      <span class="left">page ${cur} / ${b.totalPages} · ${b.totalPages - cur} left</span>
    </button>`;
  }).join('');
  const toast = flash ? `<p class="msg ok toast" role="status">${esc(flash)}</p>` : '';
  flash = null;
  return `${streak}${toast}${strip}${week}
    ${books.length ? `<div class="books">${rows}</div>` : '<p class="empty">No books in progress.</p>'}
    <div class="row actions">
      ${books.length ? '<button type="button" data-act="open-log">+ Log reading</button>' : ''}
      <a class="btn${books.length ? ' quiet' : ''}" href="#/add">+ Add book</a>
    </div>`;
}

// --- log sheet: pick book (skipped when known), type page, day defaults by clock ---

const dlgLog = document.getElementById('log');
const sheet = { bookId: null, date: today(), picking: false };

function openLog(bookId) {
  const books = L.readingBooks(data);
  Object.assign(sheet, { bookId: bookId || (books.length === 1 ? books[0].id : null), date: L.preselectDate(today(), new Date().getHours()), picking: false });
  renderSheet();
  dlgLog.showModal();
  dlgLog.querySelector('input[name=page]')?.focus(); // same tap, so iOS can open the keyboard (unverified)
}

function dayPicker() {
  const other = sheet.date !== today() && sheet.date !== yesterday();
  // ponytail: transparent native date input over a label, so iOS opens its own picker; no custom calendar
  return `<div class="dates" role="group" aria-label="Day to log">
      <button type="button" data-act="date" data-date="${yesterday()}" aria-pressed="${sheet.date === yesterday()}">Yesterday</button>
      <button type="button" data-act="date" data-date="${today()}" aria-pressed="${sheet.date === today()}">Today</button>
      <label class="other${other ? ' on' : ''}"><span>${other ? dayShort(sheet.date) : 'Other…'}</span><input type="date" data-act="pick" aria-label="Other day" max="${today()}" value="${sheet.date}"></label>
    </div>`;
}

function renderSheet() {
  const keep = dlgLog.querySelector('input[name=page]')?.value || '';
  const b = find(sheet.bookId);
  const books = L.readingBooks(data);
  let html;
  if (!b) {
    html = `<h2>Which book?</h2><div class="pick">${books.map((x) =>
      `<button type="button" class="quiet" data-act="sheet-book" data-id="${x.id}"><span>${esc(x.title)}</span><small>${pct(x)}%</small></button>`).join('')}</div>`;
  } else {
    const { min } = L.pageBounds(data, b, sheet.date);
    html = `${books.length > 1 ? '<button type="button" class="link" data-act="sheet-back">‹ Books</button>' : ''}
      <h2>${esc(b.title)}</h2>
      <p class="meta">On page ${L.currentPage(data, b)} of ${b.totalPages} · <a href="#/book/${b.id}">Details</a></p>
      <form data-act="log" data-id="${b.id}" novalidate>
        <label class="big"><span class="sr">I'm on page</span><input name="page" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="page" data-min="${min}"><output aria-live="polite"></output></label>
        ${sheet.picking ? dayPicker() : `<p class="for">For <b>${dayName(sheet.date)}</b> · <button type="button" class="link" data-act="change-date">change</button></p>`}
        <p class="msg" role="alert"></p>
        <button>Save</button>
      </form>`;
  }
  dlgLog.querySelector('.body').innerHTML = html;
  const inp = dlgLog.querySelector('input[name=page]');
  if (inp && keep) { inp.value = keep; preview(inp); }
}

// live "+N pages" next to the input, so a typo shows before saving
function preview(inp) {
  const n = int(inp.value), min = Number(inp.dataset.min);
  inp.nextElementSibling.textContent = Number.isNaN(n) || n < min ? '' : '+' + plural(n - min, 'page');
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
  app.innerHTML = screen();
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
    const page = int(form.page.value), date = sheet.date;
    const err = L.validatePage(data, book, date, page, today());
    if (err) { form.querySelector('.msg').textContent = err; return; }
    data = L.upsertEntry(data, book.id, date, page);
    save();
    const read = L.bookLog(data, book).find((r) => r.date === date).read;
    flash = 'Saved for ' + dayName(date) + ': +' + plural(read, 'page') + ' in ' + book.title;
    form.page.value = '';
    dlgLog.close();
    render();
    if (page === book.totalPages) askFinished(find(book.id), date);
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
  date(el) { sheet.date = el.dataset.date; renderSheet(); },
  'open-log'(el) { openLog(el.dataset.id); },
  'sheet-book'(el) { sheet.bookId = el.dataset.id; renderSheet(); dlgLog.querySelector('input[name=page]').focus(); },
  'sheet-back'() { sheet.bookId = null; renderSheet(); },
  'sheet-close'() { dlgLog.close(); },
  'change-date'() { sheet.picking = true; renderSheet(); },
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
    sheet.date = v && v <= today() ? v : today();
    renderSheet();
  }
});
addEventListener('hashchange', () => { if (dlgLog.open) dlgLog.close(); render(); scrollTo(0, 0); });
document.addEventListener('input', (e) => { if (e.target.name === 'page' && dlgLog.contains(e.target)) preview(e.target); });
dlgLog.addEventListener('click', (e) => { if (e.target === dlgLog) dlgLog.close(); }); // tap on the backdrop
// iOS leaves the layout viewport under the keyboard: lift the sheet above it (unverified on their iOS)
window.visualViewport?.addEventListener('resize', () => {
  dlgLog.style.marginBottom = Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px';
});

// Reopening after a while (next morning): pick the likely day again and refresh "today".
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (Date.now() - hiddenAt < 5 * 60 * 1000 || dlgLog.open) return;
  if (!location.hash.startsWith('#/add')) render();
});

render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
