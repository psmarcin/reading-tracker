import * as L from './logic.js';
import { data, save, setData } from './store.js';
import { today, yesterday, esc, fmt, dayName, dayTitle, plural, find, clone, cover, showToast } from './ui.js';
import { render } from './app.js';
import { setPending, celebrate, openRecap } from './recap.js';

// --- log sheet: every book in progress, one day ---

export const dlgLog = document.getElementById('log');
const logForm = dlgLog.querySelector('form');
export const sheet = { date: '', fromBar: false, focus: '', values: {}, errors: {}, note: '' };
export const sheetVal = (b) => sheet.values[b.id] ?? L.prefillPage(data, b, sheet.date);

export function openSheet({ date, focus, fromBar = false } = {}) {
  const books = L.readingBooks(data);
  if (!books.length) { location.hash = '#/add'; return; }
  Object.assign(sheet, { date: date ?? L.preselectDate(today(), new Date().getHours()), fromBar, focus: focus ?? books[0].id, values: {}, errors: {}, note: '' });
  renderSheet();
  dlgLog.showModal();
}

// pages read that the value implies: "+24 pages", "no change", or '' while it makes no sense yet
export function implied(b, v) {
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

export function renderSheet() {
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

export function saveSheet() {
  const res = L.applyLog(data, sheet.date, sheet.values, today());
  if (res.errors) {
    Object.assign(sheet, { errors: res.errors, focus: Object.keys(res.errors)[0], note: '' });
    return renderSheet();
  }
  if (!res.changed.length) { sheet.note = 'Nothing changed yet. Use the buttons or type the page you reached.'; return renderSheet(); }
  const before = clone(data), date = sheet.date, ms = L.milestones(data, today());
  setData(res.data);
  save();
  dlgLog.close();
  const reads = res.changed.map((id) => [find(id), L.bookLog(data, find(id)).find((r) => r.date === date).read]);
  const total = reads.reduce((n, [, r]) => n + r, 0);
  showToast('Saved · +' + plural(total, 'page') + ' in ' + (reads.length === 1 ? reads[0][0].title : reads.length + ' books'), before);
  render();
  const done = reads.map(([b]) => b).find((b) => L.entriesOf(data, b.id).find((e) => e.date === date)?.page === b.totalPages);
  const reached = L.crossed(ms, L.milestones(data, today()));
  if (done) { setPending(reached); openRecap(done, date); } else celebrate(reached);
}
