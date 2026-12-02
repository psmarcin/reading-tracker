import * as L from './logic.js';
import { data, save, setData } from './store.js';
import { today, yesterday, esc, fmt, dayTitle, plural, int, hm, find, clone, cover, showToast, setMsg } from './ui.js';
import { render } from './app.js';
import { celebrate } from './recap.js';

// Reading log: every logged day, newest first, 30 at a time. Tap an entry to edit or delete it.

const PAGE = 30;
let shown = PAGE; // days on screen; back to 30 when the reader leaves the screen (resetLog)
export const resetLog = () => { shown = PAGE; };

const isAudio = (b) => b.format === 'audio';
const dayLabel = (d) => (d === today() ? 'Today' : d === yesterday() ? 'Yesterday' : d.slice(0, 4) === today().slice(0, 4) ? dayTitle(d) : dayTitle(d) + ' ' + d.slice(0, 4));

function entryRow(b, r) {
  const read = isAudio(b) ? '+' + r.read + ' min listened' : '+' + plural(r.read, 'page');
  const spent = r.minutes == null ? '' : r.minutes + ' min';
  return `<button type="button" class="entry" data-act="entry-edit" data-id="${b.id}" data-date="${r.date}" aria-label="Edit ${esc(b.title)}, ${fmt(r.date)}">${cover(b, 's')}
    <span class="info"><b>${esc(b.title)}</b><small>${read}</small></span>${spent ? `<span class="spent">${spent}</span>` : ''}</button>`;
}

export function logScreen() {
  const share = L.dayProgress(data), rows = {};
  for (const b of data.books) for (const r of L.bookLog(data, b)) (rows[r.date] ||= []).push(entryRow(b, r));
  const dates = Object.keys(rows).sort().reverse(), list = dates.slice(0, shown);
  const days = list.map((d) => {
    const p = share[d] || 0, met = L.isMet(p);
    return `<section class="logday panel" aria-label="${dayTitle(d)}"><header><h2>${dayLabel(d)}</h2><span class="share${met ? ' met' : ''}">${met ? '✓ ' : ''}${Math.round(p * 100)}%${met ? '<span class="sr"> goal met</span>' : ''}</span></header>${rows[d].join('')}</section>`;
  }).join('');
  return `<button type="button" class="back" data-act="log-back">‹ Back</button><h1>Reading log</h1>
    ${days || '<p class="empty">Nothing logged yet.</p>'}
    ${dates.length > shown ? `<p class="center"><button type="button" class="quiet" data-act="log-more">Show older</button></p>` : ''}`;
}

// --- edit sheet: one entry, absolute values ---

export const dlgEntry = document.getElementById('entry');
let editing = null; // {id, date}

function openEdit(el, b) {
  editing = { id: b.id, date: el.dataset.date };
  const e = L.entriesOf(data, b.id).find((x) => x.date === editing.date), audio = isAudio(b);
  const pos = audio
    ? `<div class="hm" role="group" aria-labelledby="epos-label"><input name="h" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Hours" value="${Math.floor(e.page / 60)}"><span>h</span>
        <input name="m" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Minutes of the position" value="${e.page % 60}"><span>min</span></div>`
    : `<input name="page" class="pagein" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-labelledby="epos-label" value="${e.page}">`;
  dlgEntry.innerHTML = `<form novalidate data-act="entry-save" data-id="${b.id}" data-date="${editing.date}">
    <span class="grab" aria-hidden="true"></span>
    <header>${cover(b, 's')}<div class="who"><h2 id="entry-title">${esc(b.title)}</h2><small>${fmt(editing.date, { weekday: 'long', day: 'numeric', month: 'long' })}</small></div>
      <button type="button" class="x" data-act="entry-close" aria-label="Close">×</button></header>
    <div class="field"><span class="label" id="epos-label">${audio ? 'Position reached' : 'Page reached'}</span>${pos}</div>
    <label class="field"><span class="label">Minutes spent</span><input name="minutes" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="optional" value="${e.minutes ?? ''}"></label>
    <p class="msg" role="alert"></p>
    <div class="actions"><button type="button" class="del" data-act="entry-delete" data-id="${b.id}" data-date="${editing.date}">Delete</button><button class="save">Save</button></div></form>`;
  dlgEntry.showModal();
  dlgEntry.querySelector('input').focus({ preventScroll: true });
}

export function saveEntry(form, b) {
  const audio = isAudio(b), date = form.dataset.date;
  const page = audio ? (form.h.value.trim() === '' && form.m.value.trim() === '' ? NaN : int(form.h.value.trim() || '0') * 60 + int(form.m.value.trim() || '0')) : int(form.page.value);
  const raw = form.minutes.value.trim(), minutes = raw === '' ? null : int(raw);
  let err = L.validatePage(data, b, date, page, today());
  if (Number.isNaN(minutes)) err = 'Minutes must be a whole number.';
  else if (err && audio) {
    const { min, max } = L.pageBounds(data, b, date);
    err = Number.isNaN(page) ? 'Enter whole hours and minutes.' : err.startsWith('Page') ? 'Position must be ' + (min === max ? hm(min) : 'between ' + hm(min) + ' and ' + hm(max)) + ' for that day.' : err;
  }
  if (err) return setMsg(form, err);
  const before = clone(data), ms = L.milestones(data, today());
  setData(L.editEntry(data, b.id, date, page, minutes));
  save();
  dlgEntry.close();
  render();
  showToast('Updated ' + fmt(date, { day: 'numeric', month: 'short' }) + ' · ' + b.title, before);
  celebrate(L.crossed(ms, L.milestones(data, today())));
}

function deleteFromSheet(el, b) {
  const before = clone(data);
  setData(L.deleteEntry(data, b.id, el.dataset.date));
  save();
  dlgEntry.close();
  render();
  showToast('Deleted ' + fmt(el.dataset.date, { day: 'numeric', month: 'short' }) + ' · ' + b.title, before);
}

export const logClick = {
  'log-more'() { shown += PAGE; render(); },
  // ponytail: history.back() returns to Home or Stats, whichever the reader came from; a direct open falls back to Stats
  'log-back'() { if (history.length > 1) history.back(); else location.hash = '#/stats'; },
  'entry-edit': openEdit,
  'entry-close'() { dlgEntry.close(); },
  'entry-delete': deleteFromSheet,
};

dlgEntry.addEventListener('click', (e) => { if (e.target === dlgEntry) dlgEntry.close(); }); // tap on the backdrop
// same keyboard lift as the log window (see sheet.js)
const lift = () => {
  const kb = Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop);
  dlgEntry.style.setProperty('--kb', (kb > 120 ? kb : 0) + 'px');
};
visualViewport?.addEventListener('resize', lift);
visualViewport?.addEventListener('scroll', lift);
