import * as L from './logic.js';
import { data, save, setData, liveTimer, startTimer, clearTimer, putTimer } from './store.js';
import { today, yesterday, html, fmt, dayName, plural, int, hm, find, clone, cover, showToast, render, view, whenBlurred } from './ui.js';
import { celebrate, openRecap, dlgRecap } from './recap.js';

// --- log window: one book. A book list first when the reader did not tap a book and 2+ are in progress ---

export const dlgLog = document.getElementById('log');
const logForm = dlgLog.querySelector('form');
// typed values stay strings; nothing is stored until Save or Finished
const sheet = { id: '', date: '', auto: false, fromBar: false, pos: '', h: '', m: '', minutes: '', touched: false, error: '' };
let scrollY0 = 0, hashAtOpen = '';

const isAudio = (b) => b.format === 'audio';
const posEmpty = (b) => (isAudio(b) ? !sheet.h && !sheet.m : !sheet.pos);
// typed position (pages, or minutes for audiobooks); NaN when empty or not a number
const typed = (b) => (isAudio(b) ? (posEmpty(b) ? NaN : int(sheet.h || '0') * 60 + int(sheet.m || '0')) : int(sheet.pos));
const current = (b) => L.prefillPage(data, b, sheet.date); // where the day starts: that day's entry, else the page before
const bounds = (b) => L.pageBounds(data, b, sheet.date);
// the Minutes field: what the reader typed, else the prefill (audiobook change, book pace), else empty
// a running timer on this book fills it until the reader types
const minutesText = (b) => {
  if (isAudio(b)) return ''; // audiobooks have no Minutes field: listening time is the position change
  if (sheet.touched) return sheet.minutes;
  const t = liveTimer();
  return t?.bookId === b.id ? String(L.timerMinutes(t.start, L.timerEnd(t, Date.now()))) : String(L.prefillMinutes(data, b, sheet.date, typed(b)) ?? '');
};
let ticker = 0; // 1 s clock while the window shows a running timer; no re-render, so the keyboard stays up
const stopTicker = () => { clearInterval(ticker); ticker = 0; };
function timerRow(b) {
  const t = liveTimer();
  if (isAudio(b)) return '';
  if (!t) return b.status === 'reading' ? html`<button type="button" class="quiet timer-start" data-act="timer-start">Start timer</button>` : '';
  const paused = t.pausedAt != null;
  if (t.bookId !== b.id) return html`<p class="timer-other">Timer ${paused ? 'paused' : 'running'} on <b>${find(t.bookId).title}</b></p>`;
  return html`<div class="timer${paused ? ' paused' : ''}"><b class="num" id="elapsed" role="timer">${L.clockText(t.start, L.timerEnd(t, Date.now()))}</b><span>${paused ? 'Paused' : 'Timer running'}</span>${paused
    ? html`<button type="button" class="quiet" data-act="timer-resume" aria-label="Resume timer">Resume</button>`
    : html`<button type="button" class="quiet" data-act="timer-pause" aria-label="Pause timer">Pause</button>`}<button type="button" class="quiet" data-act="timer-discard">Discard</button></div>`;
}
// the Today row mark follows the timer
const timerChanged = () => { const [, route = ''] = location.hash.split('/'); if (route === '') render(); renderSheet(); };
export function timerStart() { const b = find(sheet.id); if (b && !liveTimer()) { startTimer(b.id); timerChanged(); } }
const timerSet = (f) => { const t = liveTimer(); if (t) { putTimer(f(t, Date.now())); timerChanged(); } };
export const timerPause = () => timerSet(L.pauseTimer);
export const timerResume = () => timerSet(L.resumeTimer);
export function timerDiscard() { clearTimer(); timerChanged(); }
const stopTimerOf = (b) => { if (liveTimer()?.bookId === b.id) clearTimer(); };
function tickTimer() {
  const t = liveTimer(), b = find(sheet.id), el = logForm.querySelector('#elapsed');
  if (!dlgLog.open || !t || t.pausedAt != null || t.bookId !== b?.id || !el) { stopTicker(); return; }
  el.textContent = L.clockText(t.start, Date.now());
  updateCalc();
}
// − and + around the position: one page, or one minute for audiobooks (the +10/+25 chips stay as the big jumps)
const nudgeButton = (d, audio) => html`<button type="button" class="quiet step" data-act="nudge" data-d="${d}" aria-label="One ${audio ? 'minute' : 'page'} ${d < 0 ? 'less' : 'more'}">${d < 0 ? '−' : '+'}</button>`;
const posText = (b, n) => (isAudio(b) ? hm(n) : 'page ' + n);

export function openSheet({ date, id, fromBar = false } = {}) {
  const books = L.readingBooks(data);
  if (!id && !books.length) { location.hash = '#/add'; return; } // a given book can be logged whatever its status
  Object.assign(sheet, { date: date ?? '', auto: !date, fromBar }); // auto: start() picks the day
  hashAtOpen = location.hash;
  scrollY0 = scrollY;
  document.documentElement.classList.add('locked'); // the page behind must not move (see the close handler)
  start(id ?? (books.length === 1 ? books[0].id : ''));
  dlgLog.showModal();
  focusPosition();
}

function start(id) {
  if (sheet.auto) sheet.date = L.preselectDate(today(), new Date().getHours(), data.entries.some((e) => e.bookId === id && e.date === yesterday()));
  Object.assign(sheet, { id, pos: '', h: '', m: '', minutes: '', touched: false, error: '' });
  renderSheet();
}

export function pickBook(id) { start(id); focusPosition(); }

// focus the sheet itself, not the position field: on iPhone a focused field opens the keyboard, which covers half the
// sheet; the steppers and shortcuts work without it, and a tap on the field still types. preventScroll: no page jump.
function focusPosition() {
  dlgLog.focus({ preventScroll: true });
}

export function setDate(date) {
  if (date > today()) sheet.error = 'Pick today or an earlier day.'; // iPhone's picker ignores max
  else Object.assign(sheet, { date: date || today(), auto: false, fromBar: false, error: '' });
  renderSheet();
}

function renderSheet() {
  stopTicker();
  stopHold();
  const b = find(sheet.id);
  if (!b) {
    logForm.innerHTML = html`<span class="grab" aria-hidden="true"></span>
      <header><h2 id="log-title">Which book?</h2><button type="button" class="x" data-act="sheet-close" aria-label="Close">×</button></header>
      <div class="picks">${L.readingBooks(data).map((x) => html`<button type="button" class="pick" data-act="log-pick" data-id="${x.id}">${cover(x, 's')}
        <span class="info"><b>${x.title}</b><small>${isAudio(x) ? hm(L.currentPage(data, x)) + ' of ' + hm(x.totalPages) : 'page ' + L.currentPage(data, x) + ' of ' + x.totalPages}</small></span></button>`)}</div>`;
    return;
  }
  const t = today(), other = sheet.date !== t && sheet.date !== yesterday(), base = current(b), audio = isAudio(b);
  const logged = L.entriesOf(data, b.id).find((e) => e.date === sheet.date);
  const steps = data.settings.shortcuts[audio ? 'audio' : 'book'];
  // ponytail: transparent native date input over a label, so iOS opens its own picker; no custom calendar
  logForm.innerHTML = html`<span class="grab" aria-hidden="true"></span>
    <header><a class="who-link" href="#/book/${b.id}">${cover(b, 's')}<div class="who"><h2 id="log-title">${b.title}</h2><small>${audio ? 'At ' + hm(base) + ' of ' + hm(b.totalPages) : 'On page ' + base + ' of ' + b.totalPages}</small></div></a>
      <button type="button" class="x" data-act="sheet-close" aria-label="Close">×</button></header>
    <div class="dates" role="group" aria-label="Day to log">
      <button type="button" data-act="date" data-date="${yesterday()}" aria-pressed="${sheet.date === yesterday()}">Yesterday</button>
      <button type="button" data-act="date" data-date="${t}" aria-pressed="${sheet.date === t}">Today</button>
      <label class="other${other ? ' on' : ''}"><span>${other ? fmt(sheet.date, { weekday: 'short', day: 'numeric', month: 'short' }) : 'Other'}</span><input type="date" data-act="pick" aria-label="Other day" max="${t}" value="${sheet.date}"></label>
    </div>
    ${logged ? html`<p class="logged">Logged ${dayName(sheet.date)}: ${posText(b, logged.page)}${audio || logged.minutes == null ? '' : ' · ' + logged.minutes + ' min'}. Saving replaces the ${audio ? 'position.' : 'page and adds the minutes.'}</p>` : ''}
    <div class="field"><span class="label" id="pos-label">${audio ? 'Current position' : 'Page'}</span>
      <div class="stepper pos">
      ${nudgeButton(-1, audio)}
      ${audio
        ? html`<div class="hm" role="group" aria-labelledby="pos-label"><input name="h" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" aria-label="Hours" placeholder="${Math.floor(base / 60)}" value="${sheet.h}"><span>h</span>
          <input name="m" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" aria-label="Minutes of the position" placeholder="${String(base % 60).padStart(2, '0')}" value="${sheet.m}"><span>min</span></div>`
        : html`<input name="page" class="pagein" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" aria-labelledby="pos-label" placeholder="${base}" value="${sheet.pos}">`}
      ${nudgeButton(1, audio)}
      </div>
    </div>
    <div class="shorts">${steps.map((n) => html`<button type="button" class="quiet" data-act="short" data-n="${n}" aria-label="Add ${n} ${audio ? 'minutes' : 'pages'}">+${n}${audio ? ' min' : ''}</button>`)}</div>
    ${audio ? '' : html`<label class="field"><span class="label">Minutes</span><input name="minutes" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" placeholder="optional" value="${minutesText(b)}"></label>`}
    ${timerRow(b)}
    <p class="todayline" id="todayline" hidden></p>
    <p class="calc" id="calc" aria-live="polite"></p>
    <p class="msg" role="alert">${sheet.error}</p>
    <div class="actions"><button class="save">Save</button><button type="button" class="quiet" data-act="log-finish">Finished this book</button></div>`;
  updateCalc();
  const lt = liveTimer();
  if (lt?.bookId === b.id && lt.pausedAt == null) ticker = setInterval(tickTimer, 1000);
}

// a book with a Finish by target: today's progress against the daily need, previewing what the typed position adds
function todayLine(b, v) {
  const el = logForm.querySelector('#todayline'), p = sheet.date === today() ? L.paceNeeded(data, b, today()) : null;
  el.hidden = !p || !!p.passed;
  if (el.hidden) return;
  const from = L.pageBounds(data, b, today()).min, read = Number.isNaN(v) ? p.read : Math.max(0, v - from);
  const unit = isAudio(b) ? 'min' : p.need === 1 ? 'page' : 'pages', by = fmt(b.target, { day: 'numeric', month: 'short' }), done = read >= p.need;
  el.classList.toggle('done', done); // the element is reused while typing
  el.innerHTML = done
    ? html`Today <b>${read} / ${p.need}</b> ${unit} <span aria-hidden="true">✓</span> on track for ${by}`
    : html`Today <b>${read} / ${p.need}</b> ${unit} to stay on track for ${by}`;
}

// everything that follows the typed values, without redrawing (the keyboard stays up)
function updateCalc() {
  const b = find(sheet.id);
  if (!b) return;
  const field = logForm.elements.minutes;
  if (field && !sheet.touched) field.value = minutesText(b);
  const v = typed(b), read = v - current(b), m = field ? int(field.value) : NaN;
  let text = '';
  if (!Number.isNaN(read) && read >= 0) {
    const share = L.entryProgress({ minutes: Number.isNaN(m) ? null : m }, read, b, L.goalOn(data.settings, sheet.date));
    text = (read === 0 ? 'No change' : '+' + (isAudio(b) ? read + ' min' : plural(read, 'page'))) + ' · adds ' + Math.round(share * 100) + '% of the goal';
  }
  logForm.querySelector('#calc').textContent = text;
  todayLine(b, v);
  logForm.querySelector('.msg').textContent = sheet.error;
}

function setPosition(b, n) {
  if (isAudio(b)) {
    Object.assign(sheet, { h: String(Math.floor(n / 60)), m: String(n % 60) });
    logForm.elements.h.value = sheet.h;
    logForm.elements.m.value = sheet.m;
  } else {
    sheet.pos = String(n);
    logForm.elements.page.value = sheet.pos;
  }
}

export function shortcut(el) {
  const b = find(sheet.id), v = typed(b);
  setPosition(b, L.applyShortcut(Number.isNaN(v) ? current(b) : v, Number(el.dataset.n), bounds(b)));
  sheet.error = '';
  updateCalc();
}

function nudge(d) {
  const b = find(sheet.id);
  if (!b) return;
  const v = typed(b);
  setPosition(b, L.applyShortcut(Number.isNaN(v) ? current(b) : v, d, bounds(b)));
  sheet.error = '';
  updateCalc();
}

// press and hold repeats like an iOS stepper: one step at once, then after 400 ms every 100 ms
let holdDelay = 0, holdRepeat = 0, byPointer = false, pressing = false; // byPointer: pointerdown already stepped, so its click must not
function stopHold() { clearTimeout(holdDelay); clearInterval(holdRepeat); holdDelay = holdRepeat = 0; }
dlgLog.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-act=nudge]');
  if (!el) return;
  const d = Number(el.dataset.d);
  byPointer = pressing = true;
  stopHold();
  nudge(d);
  holdDelay = setTimeout(() => { holdRepeat = setInterval(() => nudge(d), 100); }, 400);
});
dlgLog.addEventListener('pointerup', () => { pressing = false; stopHold(); });
// no click follows a cancelled press or one that slid off the button. Only while pressed: a touch also fires pointerleave
// after pointerup and before its click, and clearing the flag then made one tap step twice.
for (const type of ['pointercancel', 'pointerleave']) dlgLog.addEventListener(type, () => { stopHold(); if (pressing) byPointer = false; pressing = false; }, true);

dlgLog.addEventListener('input', (e) => {
  const { name, value } = e.target;
  if (name === 'minutes') Object.assign(sheet, { minutes: value, touched: true }); // once edited (cleared too), never refilled by the estimate
  else if (name === 'page') sheet.pos = value;
  else if (name === 'h' || name === 'm') sheet[name] = value;
  else return;
  sheet.error = '';
  updateCalc();
});

// the reason a position cannot be stored, or null
function problem(b, v, minutes) {
  const err = L.validatePage(data, b, sheet.date, v, today());
  if (Number.isNaN(minutes)) return 'Minutes must be a whole number.';
  if (!err || !isAudio(b)) return err;
  const { min, max } = bounds(b);
  if (Number.isNaN(v)) return 'Enter whole hours and minutes.';
  return err.startsWith('Page') ? `Position must be ${min === max ? hm(min) : 'between ' + hm(min) + ' and ' + hm(max)} for that day.` : err;
}

// stores the typed entry: {before, ms, read}, 'same' when nothing changed and the reader is finishing, or false with the reason shown
function commit(b, finishing) {
  const fail = (msg) => { sheet.error = msg; updateCalc(); return false; };
  if (posEmpty(b)) return finishing ? 'same' : fail(isAudio(b) ? 'Enter where you are in the audiobook.' : 'Enter the page you reached.');
  const v = typed(b), raw = isAudio(b) ? '' : logForm.elements.minutes.value.trim(), minutes = raw === '' ? null : int(raw);
  const err = problem(b, v, minutes);
  if (err) return fail(err);
  if (v === current(b) && minutes == null) return finishing ? 'same' : fail('Nothing changed yet. Enter the page you reached.');
  const read = v - current(b), before = clone(data), ms = L.milestones(data, today());
  // an audiobook entry never carries minutes: the position replaces the day's (an older entry's minutes would go stale)
  setData(isAudio(b) ? L.editEntry(data, b.id, sheet.date, v, null) : L.logEntry(data, b.id, sheet.date, v, minutes));
  save();
  return { before, ms, read };
}

function afterSave(b, r) {
  showToast('Saved · +' + (isAudio(b) ? r.read + ' min' : plural(r.read, 'page')) + ' in ' + b.title
    + (sheet.date === today() ? '' : ' for ' + (sheet.date === yesterday() ? 'yesterday' : fmt(sheet.date, { day: 'numeric', month: 'short' }))), r.before);
  render();
  return L.crossed(r.ms, L.milestones(data, today()));
}

export function saveSheet() {
  const b = find(sheet.id), r = b && commit(b, false);
  if (!r) return;
  stopTimerOf(b);
  const date = sheet.date;
  dlgLog.close();
  const reached = afterSave(b, r);
  if (L.entriesOf(data, b.id).find((e) => e.date === date)?.page === b.totalPages) { view.recapPending = reached; openRecap(b, date); } else celebrate(reached);
}

// Finished: saves what the reader typed if it changed, then the recap with the selected day as finish date
export function finishSheet() {
  const b = find(sheet.id), r = b && commit(b, true);
  if (!r) return;
  stopTimerOf(b);
  const date = sheet.date;
  dlgLog.close();
  const reached = r === 'same' ? null : afterSave(b, r);
  view.recapPending = reached;
  openRecap(b, date);
}

// --- still page behind the window ---

dlgLog.addEventListener('close', () => {
  stopTicker();
  stopHold();
  document.documentElement.classList.remove('locked');
  dlgLog.style.removeProperty('--kb');
  scrollTo(0, location.hash === hashAtOpen ? scrollY0 : 0); // a route change has its own scroll
});

// iOS leaves the layout viewport under the keyboard: lift the sheet above it, only while the keyboard is up (unverified on iOS)
const lift = () => {
  const kb = Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop);
  for (const d of [dlgLog, dlgRecap]) {
    d.style.setProperty('--kb', (kb > 120 ? kb : 0) + 'px');
    if (kb > 120) d.style.setProperty('--vvh', visualViewport.height + 'px'); else d.style.removeProperty('--vvh');
  }
  keepFocusedVisible();
};
// the field being typed in stays visible above the pinned Finished / Save row
function keepFocusedVisible() {
  const el = document.activeElement, dlg = [dlgLog, dlgRecap].find((x) => x.open && x.contains(el));
  if (!dlg || el === dlg) return;
  const r = el.getBoundingClientRect(), d = dlg.getBoundingClientRect();
  const bottom = d.bottom - (dlg.querySelector('.actions')?.offsetHeight || 0) - 8;
  if (r.bottom > bottom) dlg.scrollTop += r.bottom - bottom;
  else if (r.top < d.top + 8) dlg.scrollTop -= d.top + 8 - r.top;
}
for (const d of [dlgLog, dlgRecap]) d.addEventListener('focusin', () => setTimeout(keepFocusedVisible, 60));
visualViewport?.addEventListener('resize', lift);
visualViewport?.addEventListener('scroll', lift);

// --- actions (merged into the app's maps by app.js) ---

export const actions = {
  'log-open'() { openSheet(); },
  'log-book'(el) { openSheet({ id: el.dataset.id }); },
  'log-pick'(el) { pickBook(el.dataset.id); },
  'log-day'(el) { openSheet({ date: el.dataset.date, fromBar: true }); },
  'sheet-close'() { dlgLog.close(); },
  date(el) { setDate(el.dataset.date); },
  short: shortcut,
  nudge(el) { if (byPointer) byPointer = false; else nudge(Number(el.dataset.d)); }, // a click without a press is the keyboard
  'log-finish': finishSheet,
  'timer-start': timerStart,
  'timer-pause': timerPause,
  'timer-resume': timerResume,
  'timer-discard': timerDiscard,
};
export const submits = { 'log-save': saveSheet };
export const changes = { pick(el) { whenBlurred(el, () => setDate(el.value)); } };
