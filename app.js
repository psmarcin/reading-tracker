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
  hideToast(); // any later change makes the offered undo stale
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    alert('Could not save: ' + e.message);
  }
};

// --- helpers ---

const today = () => L.localDate(new Date());
const yesterday = () => L.addDays(today(), -1);
const app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const fmt = (d, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(d + 'T12:00:00').toLocaleDateString('en-GB', opts);
const dayName = (d) => (d === today() ? 'today' : d === yesterday() ? 'yesterday' : fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }));
const dayTitle = (d) => fmt(d, { weekday: 'long' }) + ', ' + fmt(d, { day: 'numeric', month: 'short' });
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
const ordinal = (n) => n + ((n % 10 === 1 && n % 100 !== 11) ? 'st' : (n % 10 === 2 && n % 100 !== 12) ? 'nd' : (n % 10 === 3 && n % 100 !== 13) ? 'rd' : 'th');
const int = (s) => (/^[0-9]+$/.test(String(s).trim()) ? Number(s) : NaN);
const find = (id) => data.books.find((b) => b.id === id);
const pct = (book) => Math.round((100 * L.currentPage(data, book)) / book.totalPages);
const clone = (x) => JSON.parse(JSON.stringify(x));
const shortDay = (d) => fmt(d, d.slice(0, 4) === today().slice(0, 4) ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
const daysAgo = (n) => (n === 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago');

// last export date, kept outside the data blob so a backup never carries its own timestamp
const EXPORTED = KEY + '-exported';
const lastExport = () => { try { return localStorage.getItem(EXPORTED); } catch { return null; } };
const markExported = () => { try { localStorage.setItem(EXPORTED, today()); } catch { /* reminder just stays */ } render(); };
const cover = (b, size = '') => `<span class="cover ${size}" style="--c: ${L.coverColor(b.title)}" aria-hidden="true"><span>${esc(b.title)}</span></span>`;
const starLine = (n) => `<span class="stars" aria-label="${n ? plural(n, 'star') : 'Not rated'}">${'★'.repeat(n || 0)}<i>${'★'.repeat(5 - (n || 0))}</i></span>`;
const rateButtons = (rating, act, id = '') => '<div class="rate" role="group" aria-label="Rating">' +
  [1, 2, 3, 4, 5].map((n) => `<button type="button" data-act="${act}" data-id="${id}" data-n="${n}" class="${n <= (rating || 0) ? 'on' : ''}" aria-pressed="${rating === n}" aria-label="${plural(n, 'star')}">★</button>`).join('') + '</div>';

// --- toast with one level of undo ---

const toastEl = document.getElementById('toast');
let undoData = null, toastTimer = 0;
function showToast(text, snapshot) {
  toastEl.querySelector('span').textContent = text;
  toastEl.querySelector('button').hidden = !snapshot;
  undoData = snapshot;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 6500);
}
function hideToast() { toastEl.hidden = true; undoData = null; }

// --- screens ---

function home() {
  const t = today(), days = L.pagesByDay(data), books = L.readingBooks(data);
  const last7 = L.lastDays(days, t, 7), sum = last7.reduce((n, x) => n + x.pages, 0), max = Math.max(1, ...last7.map((x) => x.pages));
  const s = L.currentStreak(days, t), yOpen = !days[yesterday()] && books.length > 0;
  const status = !books.length && !sum ? 'Your week fills up here as you read.'
    : yOpen ? `${fmt(yesterday(), { weekday: 'long' })} is open. Tap it to log last night.`
    : days[t] ? `${plural(days[t], 'page')} today. Nice.`
    : `${last7.filter((x) => x.pages).length} of 7 days with reading.`;
  const bars = last7.map(({ date, pages }) => {
    const open = date === yesterday() && !pages && books.length > 0;
    const cls = [date === t && 'today', open && 'open'].filter(Boolean).join(' ');
    return `<button type="button" class="${cls}" data-act="log-day" data-date="${date}" aria-label="${dayTitle(date)}: ${plural(pages, 'page')}. Log this day">
      <span class="n">${pages || (open ? 'log' : '')}</span>
      <span class="track"><span class="fill" style="height: ${pages ? Math.max(8, (pages / max) * 100) : 0}%"></span></span>
      <span class="d">${fmt(date, { weekday: 'narrow' })}</span></button>`;
  }).join('');
  const tiles = [
    ['Today', days[t] || 0, days[t] ? 'pages read' : 'nothing yet'],
    ['Streak', s.count, s.nudge ? 'yesterday still counts' : s.count ? (s.count === 1 ? 'day' : 'days in a row') : 'starts with a page'],
    ['This year', L.daysReadInYear(days, t), 'days read'],
  ].map(([l, v, sub]) => `<div><span class="label">${l}</span><b>${v}</b><small>${sub}</small></div>`).join('');
  const list = books.map((b) => {
    const left = b.totalPages - L.currentPage(data, b), est = L.estimatedFinish(data, b, t);
    return `<button type="button" class="book" data-act="log-book" data-id="${b.id}">${cover(b)}
      <span class="info"><span class="t"><b>${esc(b.title)}</b><span>${pct(b)}%</span></span>
      <span class="meter"><i style="width: ${pct(b)}%"></i></span>
      <small>${left} left${est ? ' · done in about ' + plural(est.days, 'day') : ''}</small></span></button>`;
  }).join('');
  return `<section class="hero" aria-label="Last 7 days">
      <div class="top"><div><span class="label">Last 7 days</span><div class="big num">${sum}<small>${sum === 1 ? 'page' : 'pages'}</small></div></div>
      <span class="label" style="text-align: right">${fmt(t, { weekday: 'short' })}<br>${fmt(t, { day: 'numeric', month: 'short' })}</span></div>
      <p class="status">${status}</p>
      <div class="bars">${bars}</div>
    </section>
    <div class="tiles">${tiles}</div>
    ${(() => { const r = L.backupDue(lastExport(), days, t); return r.due ? `<div class="remind"><span>${r.days === null ? 'No backup yet' : 'Last backup ' + daysAgo(r.days)}</span><button type="button" class="quiet" data-act="export">Export</button></div>` : ''; })()}
    ${books.length ? `<h2 class="label">Reading now</h2><div class="books">${list}</div>
      <p class="center"><a class="btn quiet" href="#/add">+ Add book</a></p>`
    : `<div class="welcome"><h2>Start with one book</h2><p class="muted">Add what you're reading now. Then log the page you reach each day; the app counts the rest.</p><p><a class="btn" href="#/add">Add a book</a></p></div>`}`;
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
  const year = today().slice(0, 4), sum = L.yearSummary(data, year), groups = L.shelf(data);
  const abandoned = data.books.filter((b) => b.status === 'abandoned');
  const finished = groups.map((g) => `<h2 class="year">${g.year} · ${plural(g.books.length, 'book')}</h2><div class="grid">${g.books.map(({ book }) =>
    `<a href="#/book/${book.id}" aria-label="${esc(book.title)}">${cover(book)}<span class="meta">${starLine(book.rating)}<span>${fmt(book.finishedOn, { day: 'numeric', month: 'short' })}</span></span></a>`).join('')}</div>`).join('');
  const reading = L.readingBooks(data);
  return `<h1>Shelf</h1>
    <div class="lead"><b>${sum.count}</b><span>${sum.count === 1 ? 'book' : 'books'} this year<br>${sum.pages.toLocaleString('en-GB')} pages${sum.rating ? ' · average ★ ' + sum.rating : ''}</span></div>
    ${reading.length ? `<h2 class="year">Reading now</h2><div class="grid">${reading.map((b) =>
      `<a href="#/book/${b.id}" aria-label="${esc(b.title)}, ${pct(b)}% read">${cover(b)}<span class="meta"><span class="meter" style="flex: 1; margin: 0 .5rem 0 0"><i style="width: ${pct(b)}%"></i></span><span>${pct(b)}%</span></span></a>`).join('')}</div>` : ''}
    ${finished || '<p class="empty">Finished books land here.</p>'}
    ${abandoned.length ? '<h2 class="year">Abandoned</h2>' + abandoned.map((b) => `<div class="plain">${cover(b)}
      <a class="info" href="#/book/${b.id}"><b>${esc(b.title)}</b><br><small>stopped at p. ${L.currentPage(data, b)} of ${b.totalPages}</small></a>
      <button type="button" class="quiet" data-act="resume" data-id="${b.id}">Resume</button></div>`).join('') : ''}`;
}

let statsMonth = null; // month shown in the stats calendar; null = this month, reset when leaving Stats

function stats() {
  const t = today(), days = L.pagesByDay(data), tot = L.totals(days, t);
  const wk = L.weeklyTotals(days, t, 12), wmax = Math.max(1, ...wk.map((w) => w.pages)), first = wk[0].pages, now = wk.at(-1).pages, last = wk.at(-2).pages;
  // compare the last full week, not the week that may have just started
  const change = first && last ? Math.round(((last - first) / first) * 100) : null;
  const month = statsMonth ?? t.slice(0, 7), firstMonth = data.entries.reduce((m, e) => (e.date < m ? e.date : m), t).slice(0, 7);
  const md = L.monthDays(days, t, month), past = md.filter((x) => !x.future), mmax = Math.max(1, ...md.map((x) => x.pages));
  const monthPages = md.reduce((n, x) => n + x.pages, 0);
  const monthName = fmt(month + '-01', month.slice(0, 4) === t.slice(0, 4) ? { month: 'long' } : { month: 'long', year: 'numeric' });
  const books = L.readingBooks(data);
  return `<h1>Stats</h1>
    <section class="panel"><div class="row" style="justify-content: space-between"><span class="label">Pages per week</span><span class="label">last 12 weeks</span></div>
      <div><span class="num" style="font-size: 2.1rem">${now}</span> <span class="label">this week</span>
        ${change === null ? '' : `<br><span class="${change > 0 ? 'pos' : 'label'}">Last week ${change >= 0 ? '+' : ''}${change}% vs ${fmt(wk[0].from, { day: 'numeric', month: 'short' })}</span>`}</div>
      <div class="wk" role="img" aria-label="Pages per week for 12 weeks, this week ${now}">${wk.map((w, i) => `<i class="${i === 11 ? 'now' : ''}" style="height: ${Math.max(2, (w.pages / wmax) * 100)}%"></i>`).join('')}</div>
      <div class="axis"><span>${fmt(wk[0].from, { day: 'numeric', month: 'short' })}</span><span>this week</span></div></section>
    <section class="panel"><div class="month">
        <button type="button" class="x" data-act="month" data-step="-1" aria-label="Previous month" ${month <= firstMonth ? 'disabled' : ''}>‹</button>
        <span><b>${monthName}</b><small>${past.filter((x) => x.pages).length} of ${plural(past.length, 'day')} · ${plural(monthPages, 'page')}</small></span>
        <button type="button" class="x" data-act="month" data-step="1" aria-label="Next month" ${month >= t.slice(0, 7) ? 'disabled' : ''}>›</button></div>
      <div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x) => `<span>${x}</span>`).join('')}${'<span></span>'.repeat(L.weekdayIndex(md[0].date))}${md.map((x) =>
        `<i class="${x.pages ? 'on' : ''}${x.future ? ' future' : ''}" style="--k: ${(0.35 + (0.65 * x.pages) / mmax).toFixed(2)}" title="${fmt(x.date)}: ${plural(x.pages, 'page')}"></i>`).join('')}</div></section>
    ${books.length ? `<section class="panel lines"><div><span class="label">Estimated finish</span></div>${books.map((b) => { const e = L.estimatedFinish(data, b, t);
      return `<div><span>${esc(b.title)}</span><span>${e ? 'done ~' + fmt(e.date, { day: 'numeric', month: 'short' }) : 'no recent reading'}</span></div>`; }).join('')}</section>` : ''}
    <section class="panel lines">${[['Pages this week', tot.week], ['This month', tot.month], ['This year', tot.year], ['All time', tot.all],
      ['Current streak', plural(L.currentStreak(days, t).count, 'day')], ['Longest streak', plural(L.longestStreak(days), 'day')], ['Days read this year', L.daysReadInYear(days, t)]]
      .map(([l, v]) => `<div><span>${l}</span><span>${typeof v === 'number' ? v.toLocaleString('en-GB') : v}</span></div>`).join('')}</section>
    <h2 class="year">Backup</h2>
    <p class="muted">Your data lives only on this phone. Export it now and then and keep the file somewhere safe.
      <br>Last backup ${lastExport() ? daysAgo(L.diffDays(lastExport(), today())) : 'never'}.</p>
    <div class="row">
      <button type="button" class="quiet" data-act="export">Export</button>
      <label class="btn quiet">Import<input type="file" accept="application/json,.json" data-act="import" hidden></label>
    </div>
    <p class="msg" id="backup-msg" role="alert"></p>`;
}

let editDay = null; // {id, date} of the log row being edited on a book page

function detail(id) {
  const b = find(id);
  if (!b) return '<p class="empty">Book not found.</p><p class="center"><a class="btn" href="#/">Back</a></p>';
  const log = L.bookLog(data, b).reverse();
  const state = b.status === 'finished'
    ? `<p class="muted">Finished ${fmt(b.finishedOn)}</p>${rateButtons(b.rating, 'rate', b.id)}`
    : `<p class="muted">${b.status === 'abandoned' ? 'Abandoned at' : 'On'} page ${L.currentPage(data, b)} of ${b.totalPages} (${pct(b)}%)</p>`;
  const actions = {
    reading: `<button type="button" data-act="finish" data-id="${b.id}">Mark finished</button>
      <button type="button" class="quiet" data-act="abandon" data-id="${b.id}">Abandon</button>`,
    abandoned: `<button type="button" data-act="resume" data-id="${b.id}">Resume</button>`,
    finished: '',
  }[b.status];
  return `<a class="back" href="${b.status === 'reading' ? '#/' : '#/shelf'}">‹ Back</a>
    <div class="dhead">${cover(b, 'm')}<div><h1>${esc(b.title)}</h1>${state}</div></div>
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
      <tbody>${log.map((r) => editDay?.id === b.id && editDay.date === r.date
        ? `<tr><td class="day">${shortDay(r.date)}</td><td colspan="3"><form class="inline" data-act="edit-day-save" data-id="${b.id}" data-date="${r.date}" novalidate>
            <input name="day" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Page reached on ${fmt(r.date)}" value="${r.page}">
            <button>Save</button><button type="button" class="quiet" data-act="edit-day-cancel">Cancel</button>
            <p class="msg" role="alert"></p></form></td></tr>`
        : `<tr data-act="edit-day" data-id="${b.id}" data-date="${r.date}"><td class="day">${shortDay(r.date)}</td>
          <td><button type="button" class="cell" data-act="edit-day" data-id="${b.id}" data-date="${r.date}" aria-label="Edit page for ${fmt(r.date)}">${r.page}</button></td><td>+${r.read}</td>
          <td><button type="button" class="x" data-act="del-entry" data-id="${b.id}" data-date="${r.date}" aria-label="Delete entry for ${fmt(r.date)}">×</button></td></tr>`).join('')}</tbody>
    </table>` : '<p class="muted">Nothing logged yet.</p>'}
    <p class="center"><button type="button" class="danger" data-act="del-book" data-id="${b.id}">Delete book</button></p>`;
}

function render() {
  const [, route = '', id] = location.hash.split('/');
  const screen = { '': home, add: addBook, shelf: shelfScreen, stats, book: () => detail(id) }[route] || home;
  app.innerHTML = screen();
  const tab = { '': '#/', shelf: '#/shelf', stats: '#/stats' }[route];
  for (const a of document.querySelectorAll('nav a')) a.toggleAttribute('aria-current', a.getAttribute('href') === tab);
}

// --- log sheet: every book in progress, one day ---

const dlgLog = document.getElementById('log');
const logForm = dlgLog.querySelector('form');
const sheet = { date: '', fromBar: false, focus: '', values: {}, errors: {}, note: '' };
const sheetVal = (b) => sheet.values[b.id] ?? L.prefillPage(data, b, sheet.date);

function openSheet({ date, focus, fromBar = false } = {}) {
  const books = L.readingBooks(data);
  if (!books.length) { location.hash = '#/add'; return; }
  Object.assign(sheet, { date: date ?? L.preselectDate(today(), new Date().getHours()), fromBar, focus: focus ?? books[0].id, values: {}, errors: {}, note: '' });
  renderSheet();
  dlgLog.showModal();
}

// pages read that the value implies: "+24 pages", "no change", or '' while it makes no sense yet
function implied(b, v) {
  const base = L.pageBounds(data, b, sheet.date).min;
  if (Number.isNaN(v) || v < base) return '';
  return v === base ? 'no change' : '+' + plural(v - base, 'page');
}

function sheetRow(b) {
  const v = sheetVal(b), base = L.pageBounds(data, b, sheet.date).min, err = sheet.errors[b.id];
  const changed = b.id in sheet.values && v !== L.prefillPage(data, b, sheet.date);
  if (b.id !== sheet.focus) {
    return `<button type="button" class="lrow" data-act="focus" data-id="${b.id}"><span class="head">${cover(b, 's')}
      <span class="info"><b>${esc(b.title)}</b><small>${err ? `<span class="msg">${esc(err)}</span>` : `was p. ${base} of ${b.totalPages}`}</small></span>
      <span class="val"><b>${Number.isNaN(v) ? '–' : v}</b><output class="${changed ? 'on' : ''}">${implied(b, v)}</output></span></span></button>`;
  }
  return `<div class="lrow focus" data-id="${b.id}"><div class="head">${cover(b, 's')}
      <span class="info"><b>${esc(b.title)}</b><small>was p. ${base} of ${b.totalPages}</small></span>
      <span class="val"><input name="page" data-id="${b.id}" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Page reached in ${esc(b.title)}" value="${Number.isNaN(v) ? '' : v}"><output class="${changed ? 'on' : ''}">${implied(b, v)}</output></span></div>
    <div class="steps">${[-1, 1, 10, 25].map((n) => `<button type="button" data-act="step" data-id="${b.id}" data-n="${n}" aria-label="${n > 0 ? 'Add' : 'Remove'} ${plural(Math.abs(n), 'page')}">${n > 0 ? '+' : '−'}${Math.abs(n)}</button>`).join('')}</div>
    <p class="msg" role="alert">${esc(err || '')}</p>
    <div class="more"><small>${b.totalPages - (Number.isNaN(v) ? base : v)} pages left</small><a href="#/book/${b.id}">Details</a></div></div>`;
}

function renderSheet() {
  const t = today(), other = sheet.date !== t && sheet.date !== yesterday();
  // ponytail: transparent native date input over a label, so iOS opens its own picker; no custom calendar
  logForm.innerHTML = `<span class="grab" aria-hidden="true"></span>
    <header><h2 id="log-title">${sheet.fromBar ? dayTitle(sheet.date) : 'Log reading'}</h2><button type="button" class="x" data-act="sheet-close" aria-label="Close">×</button></header>
    <div class="dates" role="group" aria-label="Day to log">
      <button type="button" data-act="date" data-date="${yesterday()}" aria-pressed="${sheet.date === yesterday()}">Yesterday</button>
      <button type="button" data-act="date" data-date="${t}" aria-pressed="${sheet.date === t}">Today</button>
      <label class="other${other ? ' on' : ''}"><span>${other ? fmt(sheet.date, { weekday: 'short', day: 'numeric', month: 'short' }) : 'Other'}</span><input type="date" data-act="pick" aria-label="Other day" max="${t}" value="${sheet.date}"></label>
    </div>
    ${L.readingBooks(data).map(sheetRow).join('')}
    <p class="msg" role="alert">${esc(sheet.note)}</p>
    <button class="save">Save for ${dayName(sheet.date)}</button>`;
}

function saveSheet() {
  const res = L.applyLog(data, sheet.date, sheet.values, today());
  if (res.errors) {
    Object.assign(sheet, { errors: res.errors, focus: Object.keys(res.errors)[0], note: '' });
    return renderSheet();
  }
  if (!res.changed.length) { sheet.note = 'Nothing changed yet. Use the buttons or type the page you reached.'; return renderSheet(); }
  const before = clone(data), date = sheet.date, ms = L.milestones(data, today());
  data = res.data;
  save();
  dlgLog.close();
  const reads = res.changed.map((id) => [find(id), L.bookLog(data, find(id)).find((r) => r.date === date).read]);
  const total = reads.reduce((n, [, r]) => n + r, 0);
  showToast('Saved · +' + plural(total, 'page') + ' in ' + (reads.length === 1 ? reads[0][0].title : reads.length + ' books'), before);
  render();
  const done = reads.map(([b]) => b).find((b) => L.entriesOf(data, b.id).find((e) => e.date === date)?.page === b.totalPages);
  const reached = L.crossed(ms, L.milestones(data, today()));
  if (done) { pending = reached; openRecap(done, date); } else celebrate(reached);
}

// --- milestone card: one at a time, only when newly reached ---

const dlgMile = document.getElementById('milestone');
let pending = null; // milestone waiting for the finish recap to close

const MILESTONE_TEXT = {
  streak: (n) => [n, 'days in a row', { 7: 'A whole week of reading.', 30: 'A month without missing a day.', 100: 'A hundred days. Remarkable.', 365: 'A full year, every single day.' }[n]],
  pages: (n) => [n.toLocaleString('en-GB'), 'pages read', 'Counted since you started tracking.'],
  books: (n) => [n, 'books this year', n === 10 ? 'Double digits.' : 'What a year.'],
};

function celebrate(key) {
  if (!key) return;
  const [kind, ...rest] = key.split(':');
  const [big, unit, line] = MILESTONE_TEXT[kind](Number(rest.at(-1)));
  dlgMile.innerHTML = `<div><span class="label">Milestone</span><p class="recap-big">${big}</p><h2>${unit}</h2><p class="muted">${line}</p>
    <div class="recap-actions"><button type="button" data-act="milestone-close">Continue</button></div></div>`;
  dlgMile.showModal();
}

// --- finish recap: finished, numbers, rating ---

const dlgRecap = document.getElementById('recap');
dlgRecap.addEventListener('close', () => { const k = pending; pending = null; if (k) setTimeout(() => celebrate(k), 50); });
const recap = { id: '', step: 1, date: '', rating: null };

function openRecap(book, date) {
  Object.assign(recap, { id: book.id, step: 1, date, rating: book.rating ?? null });
  renderRecap();
  dlgRecap.showModal();
}

function renderRecap() {
  const b = find(recap.id);
  if (!b) return;
  const s = L.finishStats(data, b, recap.date);
  const dots = `<div class="dots" aria-hidden="true">${[1, 2, 3].map((i) => `<i class="${i <= recap.step ? 'on' : ''}"></i>`).join('')}</div>`;
  const later = '<button type="button" class="link" data-act="recap-cancel">Not finished yet</button>';
  const body = recap.step === 1
    ? `${cover(b, 'xl')}<p class="recap-title">Finished.</p><h2>${esc(b.title)}</h2>
      <div class="recap-actions"><button type="button" data-act="recap-next">Continue</button>${later}</div>`
    : recap.step === 2
    ? `<span class="label">You read it in</span><p class="recap-big">${s.days}</p><h2>${s.days === 1 ? 'day' : 'days'}</h2>
      <div class="recap-tiles">
        <div><span class="label">Pages</span><b>${s.pages}</b><small>about ${s.perDay} a day</small></div>
        <div><span class="label">Best day</span><b>${s.best?.read ?? 0}</b><small>${s.best ? fmt(s.best.date, { weekday: 'short', day: 'numeric', month: 'short' }) : 'not logged'}</small></div>
        <div><span class="label">Reading days</span><b>${s.readingDays}</b><small>of ${s.days}</small></div>
        <div><span class="label">This year</span><b>${ordinal(s.nth)}</b><small>book finished</small></div>
      </div>
      <div class="recap-actions"><button type="button" data-act="recap-next">Continue</button></div>`
    : `<p class="recap-title" style="color: var(--text); font-size: 2.2rem">How was it?</p>${cover(b, 'm')}
      ${rateButtons(recap.rating, 'recap-rate')}<small>Optional. You can change it later.</small>
      <label>Finished on <input type="date" id="recap-date" max="${today()}" value="${recap.date}"></label>
      <div class="recap-actions"><button type="button" data-act="recap-done">Add to shelf</button>${later}</div>`;
  dlgRecap.innerHTML = `<div>${dots}${body}</div>`;
}

// --- actions ---

const setMsg = (el, text) => { const m = el.querySelector('.msg'); m.className = 'msg'; m.textContent = text; };

const submit = {
  'log-save': saveSheet,
  'edit-day-save'(form, book) {
    const page = int(form.day.value), date = form.dataset.date;
    const err = L.validatePage(data, book, date, page, today());
    if (err) return setMsg(form, err);
    const before = clone(data), ms = L.milestones(data, today());
    data = L.upsertEntry(data, book.id, date, page);
    save();
    editDay = null;
    render();
    showToast('Updated ' + fmt(date, { day: 'numeric', month: 'short' }) + ' · page ' + page, before);
    celebrate(L.crossed(ms, L.milestones(data, today())));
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
  'log-open'() { openSheet(); },
  'log-book'(el) { openSheet({ focus: el.dataset.id }); },
  'log-day'(el) { openSheet({ date: el.dataset.date, fromBar: true }); },
  'sheet-close'() { dlgLog.close(); },
  focus(el) { sheet.focus = el.dataset.id; renderSheet(); },
  date(el) { Object.assign(sheet, { date: el.dataset.date, fromBar: false, errors: {}, note: '' }); renderSheet(); },
  step(el, book) {
    const { min, max } = L.pageBounds(data, book, sheet.date), v = sheetVal(book);
    sheet.values[book.id] = Math.min(max, Math.max(min, (Number.isNaN(v) ? min : v) + Number(el.dataset.n)));
    delete sheet.errors[book.id];
    sheet.note = '';
    renderSheet();
  },
  reload() { location.reload(); },
  'edit-day'(el) { editDay = { id: el.dataset.id, date: el.dataset.date }; render(); app.querySelector('input[name=day]')?.focus(); },
  'edit-day-cancel'() { editDay = null; render(); },
  'milestone-close'() { dlgMile.close(); },
  month(el) { statsMonth = L.addMonths(statsMonth ?? today().slice(0, 7), Number(el.dataset.step)); render(); },
  undo() {
    if (!undoData) return;
    data = undoData;
    save();
    hideToast();
    render();
  },
  'recap-next'() { recap.step++; renderRecap(); },
  'recap-cancel'() { dlgRecap.close(); },
  'recap-rate'(el) { const n = Number(el.dataset.n); recap.rating = recap.rating === n ? null : n; renderRecap(); },
  'recap-done'() {
    const b = find(recap.id), picked = document.getElementById('recap-date')?.value;
    const before = clone(data), ms = L.milestones(data, today());
    Object.assign(b, { status: 'finished', finishedOn: picked && picked <= today() ? picked : recap.date, rating: recap.rating });
    save();
    // queue before closing: the recap's close handler shows whatever is pending
    const reached = L.crossed(ms, L.milestones(data, today()));
    if (reached && (!pending || pending.startsWith('pages') || reached.startsWith('books'))) pending = reached;
    dlgRecap.close();
    render();
    showToast('Added to shelf · ' + b.title, before);
  },
  rate(el, book) { const n = Number(el.dataset.n); book.rating = book.rating === n ? null : n; save(); render(); },
  finish(el, book) { openRecap(book, L.entriesOf(data, book.id).at(-1)?.date ?? today()); },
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
document.addEventListener('change', (e) => {
  if (e.target.dataset.act === 'import') importFile(e.target);
  if (e.target.dataset.act === 'pick') {
    const v = e.target.value;
    Object.assign(sheet, { date: v && v <= today() ? v : today(), fromBar: false, errors: {}, note: '' });
    renderSheet();
  }
});
document.addEventListener('input', (e) => {
  if (e.target.name !== 'page' || !dlgLog.contains(e.target)) return;
  const b = find(e.target.dataset.id), v = int(e.target.value);
  sheet.values[b.id] = v;
  delete sheet.errors[b.id];
  const out = e.target.nextElementSibling;
  out.textContent = implied(b, v);
  out.className = v !== L.prefillPage(data, b, sheet.date) ? 'on' : '';
});
// select the prefilled page on focus so typing replaces it
document.addEventListener('focusin', (e) => { if (e.target.name === 'page') setTimeout(() => e.target.select(), 0); });
dlgLog.addEventListener('click', (e) => { if (e.target === dlgLog) dlgLog.close(); }); // tap on the backdrop
addEventListener('hashchange', () => {
  statsMonth = null;
  editDay = null;
  for (const dlg of [dlgLog, dlgRecap, dlgMile]) if (dlg.open) dlg.close();
  render();
  scrollTo(0, 0);
});
// iOS leaves the layout viewport under the keyboard: lift the sheet above it (unverified on their iOS)
window.visualViewport?.addEventListener('resize', () => {
  dlgLog.style.marginBottom = Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px';
});

// Reopening after a while (next morning): refresh "today" on screen.
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (Date.now() - hiddenAt < 5 * 60 * 1000 || dlgLog.open || dlgRecap.open) return;
  if (!location.hash.startsWith('#/add')) render();
});

render();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
  // a new version finished downloading while the app is open: offer a reload instead of waiting for a cold start
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data === 'update-ready') document.getElementById('update').hidden = false; });
}
