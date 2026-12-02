import * as L from './logic.js';
import { data } from './store.js';
import { esc, fmt, hm, find, pct, shortDay, cover, rateControl, today, needLine } from './ui.js';

export let editDay = null; // {id, date} of the log row being edited on a book page
export const setEditDay = (e) => { editDay = e; };
export let editDate = null; // {id, field: 'start'|'finish'} of the date being changed on a book page
export const setEditDate = (e) => { editDate = e; };
let logOpen = null; // id of the book whose folded log the reader opened, so a re-render keeps it open
document.addEventListener('toggle', (e) => { if (e.target.matches?.('details.log')) logOpen = e.target.open ? e.target.dataset.id : null; }, true);

const FORMAT = { paper: 'Paperback', ebook: 'E-book', audio: 'Audiobook' };
const STATUS = { reading: 'Reading', paused: 'Paused', dnf: 'DNF', finished: 'Read', toread: 'To read' };

const dateRow = (b, field, label, value) => editDate?.id === b.id && editDate.field === field
  ? `<div class="drow"><span>${label}</span><form class="inline" data-act="date-save" data-id="${esc(b.id)}" data-field="${field}" novalidate>
      <input type="date" name="on" max="${today()}" value="${value ?? ''}" aria-label="${label} date">
      <button>Save</button><button type="button" class="quiet" data-act="date-cancel">Cancel</button><p class="msg" role="alert"></p></form></div>`
  : `<div class="drow"><span>${label}</span><b>${value ? fmt(value) : 'Not yet'}</b><button type="button" class="quiet" data-act="date-edit" data-id="${esc(b.id)}" data-field="${field}" aria-label="Change ${label.toLowerCase()} date">Change</button></div>`;

// book-goals: Finish by for a reading book, and the daily amount it needs
function finishBy(b) {
  const need = needLine(b, L.paceNeeded(data, b, today()));
  return `<div class="panel bdates"><div class="drow"><label for="target">Finish by</label>
      <input type="date" id="target" min="${today()}" value="${esc(b.target ?? '')}" data-act="target" data-id="${esc(b.id)}" aria-label="Finish by date">
      ${b.target ? `<button type="button" class="quiet" data-act="target-clear" data-id="${esc(b.id)}" aria-label="Clear finish by date">Clear</button>` : '<span></span>'}</div>
    ${need ? `<p class="need" id="need">${need}</p>` : ''}<p class="msg" id="target-msg" role="alert"></p></div>`;
}

export function detail(id) {
  const b = find(id);
  if (!b) return '<p class="empty">Book not found.</p><p class="center"><a class="btn" href="#/">Back</a></p>';
  if (editDate && editDate.id !== id) editDate = null;
  const log = L.bookLog(data, b).reverse();
  const audio = b.format === 'audio', at = (n) => (audio ? hm(n) : 'page ' + n);
  const where = b.status === 'finished' || b.status === 'toread' ? ''
    : `<p class="muted">${b.status === 'dnf' ? 'DNF at' : b.status === 'paused' ? 'Paused at' : 'On'} ${at(L.currentPage(data, b))} of ${audio ? hm(b.totalPages) : b.totalPages} (${pct(b)}%)</p>`;
  const pausenote = b.status === 'paused' ? `<p class="pausenote">${b.pausedUntil ? 'Returns on ' + fmt(b.pausedUntil, { day: 'numeric', month: 'short' }) : 'Paused until you resume'}</p>` : '';
  const actions = {
    reading: `<button type="button" data-act="finish" data-id="${esc(b.id)}">Finish</button>
      <button type="button" class="quiet" data-act="pause" data-id="${esc(b.id)}">Pause</button>`,
    paused: `<button type="button" data-act="resume" data-id="${esc(b.id)}">Resume</button>`,
    dnf: `<button type="button" data-act="resume" data-id="${esc(b.id)}">Resume</button>`,
    finished: '',
    toread: `<button type="button" data-act="start" data-id="${esc(b.id)}">Start reading</button>`,
  }[b.status];
  const facts = [['Format', FORMAT[b.format]], [audio ? 'Length' : 'Pages', audio ? hm(b.totalPages) : b.totalPages], ['Genre', b.genre], ['Series', b.series && b.series.name + (b.series.no !== '' && b.series.no != null ? ' #' + b.series.no : '')], ['Source', b.source]]
    .filter(([, v]) => v !== '' && v != null && v !== false);
  const rating = b.status === 'finished' ? `<div class="panel myrating"><h2>Your rating</h2>${rateControl(b.rating, 'rate', b.id)}
    <label class="field" for="note">Note</label><textarea id="note" rows="4" data-act="note" data-id="${esc(b.id)}" placeholder="One note about this book">${esc(b.note || '')}</textarea></div>` : '';
  const open = logOpen === b.id || editDay?.id === b.id;
  return `<button type="button" class="back" data-act="book-back" data-id="${esc(b.id)}">‹ Back</button>
    <div class="dhead">${cover(b, 'm')}<div class="who"><h1>${esc(b.title)}</h1>${b.author ? `<p class="muted">${esc(b.author)}</p>` : ''}
      <p class="statusline"><span class="pill ${b.status}">${STATUS[b.status]}</span> ${FORMAT[b.format]}</p>
      ${b.status === 'toread' ? '' : `<div class="meter" aria-hidden="true"><i style="width: ${b.status === 'finished' ? 100 : pct(b)}%"></i></div>`}${where}</div></div>
    ${pausenote}
    ${actions ? `<div class="row actions2">${actions}</div>` : ''}
    ${rating}
    <h2 class="year">Details</h2>
    <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <p><a class="btn quiet" href="#/edit/${esc(b.id)}">Edit book</a></p>
    ${b.status === 'toread' ? '' : `<div class="panel bdates">${dateRow(b, 'start', 'Started', L.startedOf(data, b))}${b.status === 'finished' ? dateRow(b, 'finish', 'Finished', b.finishedOn) : ''}</div>`}
    ${b.status === 'reading' ? finishBy(b) : ''}
    ${b.status === 'toread' ? '' : `<details class="log" data-id="${esc(b.id)}"${open ? ' open' : ''}><summary>Log · ${log.length} ${log.length === 1 ? 'entry' : 'entries'}</summary>
    ${log.length ? `<table>
      <thead><tr><th>Day</th><th>Page</th><th>Read</th><th></th></tr></thead>
      <tbody>${log.map((r) => editDay?.id === b.id && editDay.date === r.date
        ? `<tr><td class="day">${shortDay(r.date)}</td><td colspan="3"><form class="inline" data-act="edit-day-save" data-id="${esc(b.id)}" data-date="${esc(r.date)}" novalidate>
            <input name="day" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Page reached on ${fmt(r.date)}" value="${r.page}">
            <button>Save</button><button type="button" class="quiet" data-act="edit-day-cancel">Cancel</button>
            <p class="msg" role="alert"></p></form></td></tr>`
        : `<tr data-act="edit-day" data-id="${esc(b.id)}" data-date="${esc(r.date)}"><td class="day">${shortDay(r.date)}</td>
          <td><button type="button" class="cell" data-act="edit-day" data-id="${esc(b.id)}" data-date="${esc(r.date)}" aria-label="Edit page for ${fmt(r.date)}">${r.page}</button></td><td>+${r.read}</td>
          <td><button type="button" class="x" data-act="del-entry" data-id="${esc(b.id)}" data-date="${esc(r.date)}" aria-label="Delete entry for ${fmt(r.date)}">×</button></td></tr>`).join('')}</tbody>
    </table>` : '<p class="muted">Nothing logged yet.</p>'}
    </details>`}
    <p class="center"><button type="button" class="danger" data-act="del-book" data-id="${esc(b.id)}">Delete book</button></p>`;
}

// --- pause options sheet and the "paused books are back" message (pause-and-statuses) ---

export function pauseSheet(b) {
  const t = today(), d = (x) => fmt(x, { day: 'numeric', month: 'short' });
  return `<form method="dialog" class="pausesheet"><span class="grab"></span>
    <h2 id="pause-title">Pause ${esc(b.title)}</h2>
    <p class="muted">It leaves Today and comes back by itself.</p>
    <button type="button" class="opt" data-act="pause-do" data-id="${esc(b.id)}" data-kind="week"><b>1 week</b><small>back on ${d(L.pauseEnd(t, 'week'))}</small></button>
    <button type="button" class="opt" data-act="pause-do" data-id="${esc(b.id)}" data-kind="month"><b>1 month</b><small>back on ${d(L.pauseEnd(t, 'month'))}</small></button>
    <button type="button" class="opt" data-act="pause-do" data-id="${esc(b.id)}" data-kind="indef"><b>Indefinitely</b><small>until you resume it</small></button>
    <label class="opt until"><b>Until a date</b><small>pick a day</small><input type="date" data-act="pause-date" data-id="${esc(b.id)}" min="${L.addDays(t, 1)}" aria-label="Pause until a date"></label>
    <button type="button" class="opt quit" data-act="pause-do" data-id="${esc(b.id)}" data-kind="quit"><b>Quit reading</b><small>marks it DNF</small></button>
    <p class="msg" role="alert"></p>
    <button type="button" class="quiet" data-act="pause-close">Cancel</button></form>`;
}

export const backMessage = (books) => `<div class="backmsg"><h2 id="back-title">${books.length === 1 ? 'A paused book is back' : books.length + ' paused books are back'}</h2>
  <div class="backlist">${books.map((b) => `<div>${cover(b, 'm')}<b>${esc(b.title)}</b></div>`).join('')}</div>
  <button type="button" data-act="back-close">OK</button></div>`;
