import * as L from './logic.js';
import { data, save, setData } from './store.js';
import { whenBlurred, html, fmt, plural, ordinal, hm, int, find, clone, pct, shortDay, cover, rateControl, today, needLine, render, showToast, setMsg, view } from './ui.js';
import * as Covers from './covers.js';
import { celebrate, openRecap } from './recap.js';

export const dlgPause = document.getElementById('pause'), dlgBack = document.getElementById('back');

document.addEventListener('toggle', (e) => { if (e.target.matches?.('details.log')) view.logOpen = e.target.open ? e.target.dataset.id : null; }, true);

const FORMAT = { paper: 'Paperback', ebook: 'E-book', audio: 'Audiobook' };
const STATUS = { reading: 'Reading', paused: 'Paused', dnf: 'DNF', finished: 'Read', toread: 'To read' };

const dateRow = (b, field, label, value) => view.editDate?.id === b.id && view.editDate.field === field
  ? html`<div class="drow"><span>${label}</span><form class="inline" data-act="date-save" data-id="${b.id}" data-field="${field}" novalidate>
      <input type="date" name="on" max="${today()}" value="${value ?? ''}" aria-label="${label} date">
      <button>Save</button><button type="button" class="quiet" data-act="date-cancel">Cancel</button><p class="msg" role="alert"></p></form></div>`
  : html`<div class="drow"><span>${label}</span><b>${value ? fmt(value) : 'Not yet'}</b><button type="button" class="quiet" data-act="date-edit" data-id="${b.id}" data-field="${field}" aria-label="Change ${label.toLowerCase()} date">Change</button></div>`;

// re-read: every read of a book read more than once, oldest first, the others linked
function readsPanel(b) {
  const reads = L.readsOf(data, b);
  if (reads.length < 2) return '';
  const done = reads.filter((r) => r.status === 'finished').length;
  const when = (r) => { const s = L.startedOf(data, r); return r.status === 'finished' ? (s ? shortDay(s) + ' – ' : '') + shortDay(r.finishedOn) : STATUS[r.status] + (s ? ' · since ' + shortDay(s) : ''); };
  return html`<div class="panel reads"><h2>Reads</h2><p class="muted">${done ? 'Read ' + plural(done, 'time') : 'Not finished yet'}</p>
    ${reads.map((r, i) => r.id === b.id
      ? html`<div class="drow" aria-current="page"><span>${ordinal(i + 1)} read</span><b>${when(r)}</b><small class="muted">This read</small></div>`
      : html`<a class="drow" href="#/book/${r.id}"><span>${ordinal(i + 1)} read</span><b>${when(r)}</b><span aria-hidden="true">›</span></a>`)}</div>`;
}

// book-goals: Finish by for a reading book, and the daily amount it needs
function finishBy(b) {
  const need = needLine(b, L.paceNeeded(data, b, today()));
  return html`<div class="panel bdates"><div class="drow"><label for="target">Finish by</label>
      <input type="date" id="target" min="${today()}" value="${b.target ?? ''}" data-act="target" data-id="${b.id}" aria-label="Finish by date">
      ${b.target ? html`<button type="button" class="quiet" data-act="target-clear" data-id="${b.id}" aria-label="Clear finish by date">Clear</button>` : html`<span></span>`}</div>
    ${need ? html`<p class="need" id="need">${need}</p>` : ''}<p class="msg" id="target-msg" role="alert"></p></div>`;
}

export function detail(id) {
  const b = find(id);
  if (!b) return html`<p class="empty">Book not found.</p><p class="center"><a class="btn" href="#/">Back</a></p>`;
  if (view.editDate && view.editDate.id !== id) view.editDate = null;
  const log = L.bookLog(data, b).reverse();
  const audio = b.format === 'audio', at = (n) => (audio ? hm(n) : 'page ' + n);
  const edit = audio ? 'entry-edit' : 'edit-day'; // an audiobook row opens the Calendar's entry sheet (hours and minutes); the inline editor takes a page
  const where = b.status === 'finished' || b.status === 'toread' ? ''
    : html`<p class="muted">${b.status === 'dnf' ? 'DNF at' : b.status === 'paused' ? 'Paused at' : 'On'} ${at(L.currentPage(data, b))} of ${audio ? hm(b.totalPages) : b.totalPages} (${pct(b)}%)</p>`;
  const pausenote = b.status === 'paused' ? html`<p class="pausenote">${b.pausedUntil ? 'Returns on ' + fmt(b.pausedUntil, { day: 'numeric', month: 'short' }) : 'Paused until you resume'}</p>` : '';
  const reread = L.canReread(data, b) ? html`<button type="button" class="quiet" data-act="reread" data-id="${b.id}">Re-read</button>` : '';
  const actions = {
    reading: html`<button type="button" data-act="finish" data-id="${b.id}">Finish</button>
      <button type="button" class="quiet" data-act="pause" data-id="${b.id}">Pause</button>`,
    paused: html`<button type="button" data-act="resume" data-id="${b.id}">Resume</button>`,
    dnf: html`<button type="button" data-act="resume" data-id="${b.id}">Resume</button>`,
    finished: '',
    toread: html`<button type="button" data-act="start" data-id="${b.id}">Start reading</button>`,
  }[b.status];
  const facts = [['Format', FORMAT[b.format]], [audio ? 'Length' : 'Pages', audio ? hm(b.totalPages) : b.totalPages], ['Genre', b.genre], ['Series', b.series && b.series.name + (b.series.no !== '' && b.series.no != null ? ' #' + b.series.no : '')], ['Source', b.source]]
    .filter(([, v]) => v !== '' && v != null && v !== false);
  const rating = b.status === 'finished' ? html`<div class="panel myrating"><h2>Your rating</h2>${rateControl(b.rating, 'rate', b.id)}
    <label class="field" for="note">Note</label><textarea id="note" rows="4" data-act="note" data-id="${b.id}" placeholder="One note about this book">${b.note || ''}</textarea></div>` : '';
  const open = view.logOpen === b.id || view.editDay?.id === b.id;
  return html`<button type="button" class="back" data-act="book-back" data-id="${b.id}">‹ Back</button>
    <div class="dhead">${cover(b, 'm')}<div class="who"><h1 class="${b.title.length > 40 ? 'long' : ''}">${b.title}</h1>${b.author ? html`<p class="muted">${b.author}</p>` : ''}
      <p class="statusline"><span class="pill ${b.status}">${STATUS[b.status]}</span> ${FORMAT[b.format]}</p>
      ${b.status === 'toread' ? '' : html`<div class="meter" aria-hidden="true"><i style="width: ${b.status === 'finished' ? 100 : pct(b)}%"></i></div>`}${where}</div></div>
    ${pausenote}
    ${actions ? html`<div class="row actions2">${actions}</div>` : ''}
    ${rating}
    <h2 class="year">Details</h2>
    <dl class="facts">${facts.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
    <p class="bookbtns"><a class="btn quiet" href="#/edit/${b.id}">Edit book</a>${reread}</p>
    ${b.status === 'toread' ? '' : html`<div class="panel bdates">${dateRow(b, 'start', 'Started', L.startedOf(data, b))}${b.status === 'finished' ? dateRow(b, 'finish', 'Finished', b.finishedOn) : ''}</div>`}
    ${b.status === 'reading' ? finishBy(b) : ''}
    ${readsPanel(b)}
    ${b.status === 'toread' ? '' : html`<details class="log" data-id="${b.id}"${open ? ' open' : ''}><summary>Log · ${log.length} ${log.length === 1 ? 'entry' : 'entries'}</summary>
    ${log.length ? html`<table>
      <thead><tr><th>Day</th><th>${audio ? 'At' : 'Page'}</th><th>Read</th>${audio ? '' : html`<th>Min</th>`}<th></th></tr></thead>
      <tbody>${log.map((r) => view.editDay?.id === b.id && view.editDay.date === r.date
        ? html`<tr><td class="day">${shortDay(r.date)}</td><td colspan="${audio ? 3 : 4}"><form class="inline" data-act="edit-day-save" data-id="${b.id}" data-date="${r.date}" novalidate>
            <input name="day" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" aria-label="Page reached on ${fmt(r.date)}" value="${r.page}">
            <button>Save</button><button type="button" class="quiet" data-act="edit-day-cancel">Cancel</button>
            <p class="msg" role="alert"></p></form></td></tr>`
        : html`<tr data-act="${edit}" data-id="${b.id}" data-date="${r.date}"><td class="day">${shortDay(r.date)}</td>
          <td><button type="button" class="cell" data-act="${edit}" data-id="${b.id}" data-date="${r.date}" aria-label="Edit ${audio ? 'position' : 'page'} for ${fmt(r.date)}">${audio ? hm(r.page) : r.page}</button></td><td>+${r.read}${audio ? ' min' : ''}</td>${audio ? '' : html`<td class="mins">${r.minutes ?? ''}</td>`}
          <td><button type="button" class="x" data-act="del-entry" data-id="${b.id}" data-date="${r.date}" aria-label="Delete entry for ${fmt(r.date)}">×</button></td></tr>`)}</tbody>
    </table>` : html`<p class="muted">Nothing logged yet.</p>`}
    </details>`}
    <p class="center"><button type="button" class="danger" data-act="del-book" data-id="${b.id}">Delete book</button></p>`;
}

// --- pause options sheet and the "paused books are back" message (pause-and-statuses) ---

export function pauseSheet(b) {
  const t = today(), d = (x) => fmt(x, { day: 'numeric', month: 'short' });
  return html`<form method="dialog" class="pausesheet"><span class="grab"></span>
    <h2 id="pause-title">Pause ${b.title}</h2>
    <p class="muted">It leaves Today and comes back by itself.</p>
    <button type="button" class="opt" data-act="pause-do" data-id="${b.id}" data-kind="week"><b>1 week</b><small>back on ${d(L.pauseEnd(t, 'week'))}</small></button>
    <button type="button" class="opt" data-act="pause-do" data-id="${b.id}" data-kind="month"><b>1 month</b><small>back on ${d(L.pauseEnd(t, 'month'))}</small></button>
    <button type="button" class="opt" data-act="pause-do" data-id="${b.id}" data-kind="indef"><b>Indefinitely</b><small>until you resume it</small></button>
    <label class="opt until"><b>Until a date</b><small>pick a day</small><input type="date" data-act="pause-date" data-id="${b.id}" min="${L.addDays(t, 1)}" aria-label="Pause until a date"></label>
    <button type="button" class="opt quit" data-act="pause-do" data-id="${b.id}" data-kind="quit"><b>Quit reading</b><small>marks it DNF</small></button>
    <p class="msg" role="alert"></p>
    <button type="button" class="quiet" data-act="pause-close">Cancel</button></form>`;
}

export const backMessage = (books) => html`<div class="backmsg"><h2 id="back-title">${books.length === 1 ? 'A paused book is back' : books.length + ' paused books are back'}</h2>
  <div class="backlist">${books.map((b) => html`<div>${cover(b, 'm')}<b>${b.title}</b></div>`)}</div>
  <button type="button" data-act="back-close">OK</button></div>`;

// --- actions of the book page and its sheets (merged into the app's maps by app.js) ---

const startReading = (el, book) => { setData(L.setStatus(data, book.id, 'reading', today())); save(); location.hash = '#/'; };

function pauseBook(next) {
  setData(next);
  save();
  dlgPause.close();
  location.hash = '#/';
  render(); // the hash may already be '#/'
}

export const actions = {
  'edit-day'(el) { view.editDay = { id: el.dataset.id, date: el.dataset.date }; render(); document.getElementById('app').querySelector('input[name=day]')?.focus(); },
  'edit-day-cancel'() { view.editDay = null; render(); },
  'date-edit'(el) { view.editDate = { id: el.dataset.id, field: el.dataset.field }; render(); document.getElementById('app').querySelector('input[type=date]')?.focus(); },
  'date-cancel'() { view.editDate = null; render(); },
  'target-clear'(el, book) { delete book.target; save(); render(); },
  rate(el, book) { book.rating = L.rateStep(book.rating, Number(el.dataset.n) || 0, Number(el.dataset.q) || 0); save(); render(); },
  finish(el, book) { openRecap(book, L.entriesOf(data, book.id).at(-1)?.date ?? today()); },
  pause(el, book) { dlgPause.innerHTML = String(pauseSheet(book)); dlgPause.showModal(); },
  'pause-close'() { dlgPause.close(); },
  'pause-do'(el, book) {
    const t = today(), kind = el.dataset.kind;
    pauseBook(kind === 'quit' ? L.setStatus(data, book.id, 'dnf', t) : L.setStatus(data, book.id, 'paused', t, kind === 'indef' ? null : L.pauseEnd(t, kind)));
  },
  'back-close'() { dlgBack.close(); },
  resume: startReading,
  start: startReading, // To read -> reading, from today
  async reread(el, book) { // a new read from the beginning; the photo is copied (IndexedDB is keyed by book id), inline if that fails
    if (el.dataset.busy) return;
    el.dataset.busy = '1'; // a second tap while the photo is written must not start a second read
    const id = crypto.randomUUID(), src = L.coverSrc(book, Covers.map);
    let cv = src;
    if (src) try { await Covers.put(id, src); cv = L.COVER_MARK; } catch { /* stays inline: never lose the photo */ }
    delete el.dataset.busy;
    if (!L.canReread(data, book)) return Covers.remove(id); // started meanwhile (another tap, a sync)
    const before = clone(data);
    setData(L.rereadBook(data, book, id, today(), cv));
    if (!save()) { setData(before); return Covers.remove(id); } // save() said why
    location.hash = '#/';
    showToast('Reading again · ' + book.title, before);
  },
  'del-entry'(el, book) {
    const before = clone(data);
    setData(L.deleteEntry(data, book.id, el.dataset.date));
    save();
    render();
    showToast('Deleted ' + fmt(el.dataset.date, { day: 'numeric', month: 'short' }) + ' · ' + book.title, before);
  },
  'del-book'(el, book) {
    if (!confirm('Delete "' + book.title + '" and everything logged for it?')) return;
    data.books = data.books.filter((b) => b.id !== book.id);
    for (const b of data.books) if (b.rereadOf === book.id) { if (book.rereadOf) b.rereadOf = book.rereadOf; else delete b.rereadOf; } // the next read follows the one before
    data.entries = data.entries.filter((e) => e.bookId !== book.id);
    if (save()) Covers.remove(book.id);
    location.hash = book.status === 'reading' ? '#/' : '#/shelf';
  },
};

export const submits = {
  'edit-day-save'(form, book) {
    const page = int(form.day.value), date = form.dataset.date;
    const err = L.validatePage(data, book, date, page, today());
    if (err) return setMsg(form, err);
    const before = clone(data), ms = L.milestones(data, today());
    setData(L.editEntry(data, book.id, date, page, L.entriesOf(data, book.id).find((e) => e.date === date)?.minutes ?? null));
    save();
    view.editDay = null;
    render();
    showToast('Updated ' + fmt(date, { day: 'numeric', month: 'short' }) + ' · page ' + page, before);
    celebrate(L.crossed(ms, L.milestones(data, today())));
  },
  'date-save'(form, book) {
    const on = form.on.value, field = form.dataset.field;
    const first = L.entriesOf(data, book.id)[0]?.date;
    if (field === 'start' && !on && first) return setMsg(form, 'Started follows the first logged day, ' + fmt(first) + '.');
    const err = field === 'start' ? L.validateStarted(data, book, on, today()) : L.validateFinished(data, book, on, today());
    if (err) return setMsg(form, err);
    let counted = '';
    if (field === 'start') book.startedOn = on || null;
    else {
      book.finishedOn = on;
      // books finished before finishing logged the rest: credit it now, like finishing does
      const rest = book.totalPages - L.currentPage(data, book), next = L.finishRest(data, book, on);
      if (next !== data) {
        setData(next);
        counted = 'Counted the last ' + (book.format !== 'audio' ? plural(rest, 'page') : rest < 60 ? rest + ' min' : hm(rest)) + ' on ' + fmt(on, { day: 'numeric', month: 'short' });
      }
    }
    save();
    view.editDate = null;
    render();
    if (counted) showToast(counted);
  },
};

// change events, by data-act
export const changes = {
  target(el) { // book-goals: Finish by
    const b = find(el.dataset.id), err = L.validateTarget(el.value, today());
    if (!b) return;
    if (err) { const m = document.getElementById('target-msg'); m.className = 'msg'; m.textContent = err; return; }
    if (el.value) b.target = el.value; else delete b.target;
    save();
    whenBlurred(el, render);
  },
  'pause-date'(el) { // pause-until-date
    const b = find(el.dataset.id), on = el.value, err = on ? L.validatePauseDate(on, today()) : 'Pick a date.';
    if (!b) return;
    if (err) return setMsg(dlgPause, err);
    // the sheet closes only when the picker is done; the value is read then, not on the first change
    whenBlurred(el, () => { const v = el.value, e2 = v ? L.validatePauseDate(v, today()) : 'Pick a date.'; if (e2) setMsg(dlgPause, e2); else pauseBook(L.setStatus(data, b.id, 'paused', today(), v)); });
  },
  note(el) { const b = find(el.dataset.id); if (b) { b.note = el.value.trim(); save(); } },
};
