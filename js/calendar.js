import * as L from './logic.js';
import { data, save, setData } from './store.js';
import { today, html, fmt, dayTitle, plural, int, hm, clone, cover, showToast, setMsg, render, view } from './ui.js';
import { celebrate } from './recap.js';

// Calendar: the month as a Goal view (which days met the goal) or a Books view (which books were read), a panel for the
// chosen day with its entries, and the way to log that day. Tap an entry to edit or delete it.

const isAudio = (b) => b.format === 'audio';
const STATE = { met: 'goal met', some: 'some reading', none: 'no reading', future: '' };

const monthOf = (t) => view.calMonth ?? t.slice(0, 7);
// the day shown in the panel: the tapped one, else today while the current month is on screen
const dayOf = (t) => view.calDay ?? (monthOf(t) === t.slice(0, 7) ? t : null);

// col: 0 Monday .. 6 Sunday. In Goal view a met run is a band: rl/rr reach the neighbour in the row, wl/wr continue over the week edge, end gets the circle
function cell(c, mode, byDay, col) {
  const books = byDay[c.date] || [], n = Number(c.date.slice(8)), sel = c.date === dayOf(today());
  const run = mode === 'goal' && c.state === 'met' ? [c.runPrev && (col ? 'rl' : 'wl'), c.runNext && (col < 6 ? 'rr' : 'wr'), !(c.runPrev && c.runNext) && 'end'] : [];
  const cls = ['mday', mode === 'books' && 'bk', c.state, ...run, c.today && 'today', sel && 'sel'].filter(Boolean).join(' ');
  const what = mode === 'books' ? (books.length ? plural(books.length, 'book') : 'no reading') : STATE[c.state];
  const label = fmt(c.date, { day: 'numeric', month: 'long' }) + (what && c.state !== 'future' ? ', ' + what : '') + (c.today ? ', today' : '');
  const inner = html`<b class="num">${n}</b>${books.length ? html`<span class="cv">${books.map((b) => cover(b, 'xs'))}</span>` : ''}`;
  return c.state === 'future' ? html`<span class="${cls}" aria-label="${label}">${inner}</span>`
    : html`<button type="button" class="${cls}" data-act="cal-day" data-date="${c.date}" aria-label="${label}" aria-pressed="${sel}">${inner}</button>`;
}

export function entryRow(e, date) {
  const read = isAudio(e.book) ? '+' + e.read + ' min listened' : '+' + plural(e.read, 'page');
  const spent = e.minutes == null ? '' : e.minutes + ' min';
  return html`<button type="button" class="entry" data-act="entry-edit" data-id="${e.book.id}" data-date="${date}">${cover(e.book, 's')}
    <span class="info"><b>${e.book.title}</b><small>${read}</small></span>${spent ? html`<span class="spent">${spent}</span>` : ''}</button>`;
}

function dayPanel(date, goal) {
  const entries = L.dayEntries(data, date), p = goal[date] || 0, met = L.isMet(p);
  return html`<section class="panel dayp" aria-label="${dayTitle(date)}"><header><h2>${date === today() ? 'Today' : dayTitle(date)}</h2>
      <span class="share${met ? ' met' : ''}">${met ? '✓ ' : ''}${L.sharePct(p)}%${met ? html`<span class="sr"> goal met</span>` : ''}</span></header>
    ${entries.length ? entries.map((e) => entryRow(e, date)) : html`<p class="muted">Nothing logged this day.</p>`}
    <button type="button" class="logday" data-act="log-day" data-date="${date}">Log for this day</button></section>`;
}

const footer = (goal, t, met) => html`<section class="panel calfoot"><div class="pfig">${[[L.currentStreak(goal, t).count, 'day streak'], [met, 'days met'], [L.longestStreak(goal), 'best streak']]
    .map(([n, l]) => html`<div><b class="num">${n}</b><span class="label">${l}</span></div>`)}</div>
  <p class="muted center">${plural(L.daysReadInYear(goal, t), 'day')} read in ${t.slice(0, 4)}</p></section>`;

export function calendar() {
  const t = today(), month = monthOf(t), goal = L.dayProgress(data), mode = view.calMode, day = dayOf(t);
  const weeks = L.calendarWeeks(goal, month, t).flat(), byDay = mode === 'books' ? L.booksByDay(data, month) : {};
  const first = data.entries.reduce((m, e) => (e.date < m ? e.date : m), t).slice(0, 7);
  const met = weeks.filter((c) => c && c.state === 'met').length, mname = fmt(month + '-01', { month: 'long' });
  return html`<h1>Calendar</h1>
    <a class="panel logrow" href="#/log"><span>Reading log</span><span aria-hidden="true">›</span></a>
    <div class="seg calseg" role="group" aria-label="Calendar view">${[['goal', 'Goal'], ['books', 'Books']].map(([k, l]) => html`<button type="button" class="quiet" data-act="cal-mode" data-mode="${k}" aria-pressed="${k === mode}">${l}</button>`)}</div>
    <section class="panel mcal"><div class="month">
        <button type="button" class="x" data-act="cal-step" data-step="-1" aria-label="Previous month" ${month <= first ? 'disabled' : ''}>‹</button>
        <span><b>${mname}</b><small>${month.slice(0, 4)}</small></span>
        <button type="button" class="x" data-act="cal-step" data-step="1" aria-label="Next month" ${month >= t.slice(0, 7) ? 'disabled' : ''}>›</button></div>
      <div class="mcalhead" aria-hidden="true">${'MTWTFSS'.split('').map((c) => html`<span>${c}</span>`)}</div>
      <div class="mcalgrid${mode === 'goal' ? ' rng' : ''}">${weeks.map((c, i) => (c ? cell(c, mode, byDay, i % 7) : html`<span></span>`))}</div></section>
    ${day ? dayPanel(day, goal) : ''}
    ${mode === 'goal' ? footer(goal, t, met) : ''}`;
}

// --- edit sheet: one entry, absolute values ---

export const dlgEntry = document.getElementById('entry');

function openEdit(el, b) {
  view.logEditing = { id: b.id, date: el.dataset.date };
  const e = L.entriesOf(data, b.id).find((x) => x.date === view.logEditing.date), audio = isAudio(b);
  const pos = audio
    ? html`<div class="hm" role="group" aria-labelledby="epos-label"><input name="h" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Hours" value="${Math.floor(e.page / 60)}"><span>h</span>
        <input name="m" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Minutes of the position" value="${e.page % 60}"><span>min</span></div>`
    : html`<input name="page" class="pagein" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-labelledby="epos-label" value="${e.page}">`;
  dlgEntry.innerHTML = html`<form novalidate data-act="entry-save" data-id="${b.id}" data-date="${view.logEditing.date}">
    <span class="grab" aria-hidden="true"></span>
    <header>${cover(b, 's')}<div class="who"><h2 id="entry-title">${b.title}</h2><small>${fmt(view.logEditing.date, { weekday: 'long', day: 'numeric', month: 'long' })}</small></div>
      <button type="button" class="x" data-act="entry-close" aria-label="Close">×</button></header>
    <div class="field"><span class="label" id="epos-label">${audio ? 'Position reached' : 'Page reached'}</span>${pos}</div>
    <label class="field"><span class="label">Minutes spent</span><input name="minutes" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="optional" value="${e.minutes ?? ''}"></label>
    <p class="msg" role="alert"></p>
    <div class="actions"><button type="button" class="del" data-act="entry-delete" data-id="${b.id}" data-date="${view.logEditing.date}">Delete</button><button class="save">Save</button></div></form>`;
  dlgEntry.showModal();
  dlgEntry.focus({ preventScroll: true }); // the sheet itself: a focused field opens the phone keyboard over it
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

export const submits = { 'entry-save': saveEntry };
export const actions = {
  'cal-mode'(el) { view.calMode = el.dataset.mode; render(); },
  'cal-day'(el) { if (el.dataset.date <= today()) view.calDay = el.dataset.date; render(); },
  'cal-step'(el) { // one month; the limits are the month of the first entry and the current month
    const t = today(), first = data.entries.reduce((m, e) => (e.date < m ? e.date : m), t).slice(0, 7);
    const m = L.addMonths(monthOf(t), Number(el.dataset.step));
    if (m >= first && m <= t.slice(0, 7)) { view.calMonth = m === t.slice(0, 7) ? null : m; view.calDay = null; }
    render();
  },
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
