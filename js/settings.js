import * as L from './logic.js';
import { data, save, lastExport } from './store.js';
import { today, int, daysAgo, html } from './ui.js';
import { state as syncState, status as syncStatus } from './sync.js';

// goal and shortcut fields: [label, unit] by field name; `goal-*` change the goal from today, `<kind>-<i>` a shortcut
const GOALS = [['goal-pages', 'Pages a day'], ['goal-minutes', 'Minutes a day']];
const SHORTS = [['book', 'Books', 'pages'], ['audio', 'Audiobooks', 'minutes']];

const field = (name, label, value, aria = label) => html`<div class="set"><label for="f-${name}">${label}</label><div class="stepper">
    <button type="button" class="quiet" data-act="step" data-field="${name}" data-d="-1" aria-label="Less: ${aria}">−</button>
    <input id="f-${name}" name="${name}" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="${aria}" value="${value}" data-act="set">
    <button type="button" class="quiet" data-act="step" data-field="${name}" data-d="1" aria-label="More: ${aria}">+</button></div></div>`;

const THEME_NAMES = { system: 'System', light: 'Light', dark: 'Dark' };
const BAR = { light: '#ffffff', dark: '#0d1322' }; // theme-color per look; matches --bg

// Show the reader's theme: data-theme on <html> forces light or dark, none follows the phone.
// The browser bar colour follows: both theme-color metas take the forced colour, or go back to their media queries.
export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme; else delete root.dataset.theme;
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) {
    const own = m.media.includes('dark') ? 'dark' : 'light';
    m.content = BAR[theme === 'light' || theme === 'dark' ? theme : own];
  }
}

// save the reader's choice and show it at once
export function setTheme(theme) {
  if (!L.THEMES.includes(theme)) return;
  data.settings.theme = theme;
  save();
  applyTheme(theme);
}
// book-goals: Books per month / year, empty means off
const BOOKGOALS = [['month', 'Books per month'], ['year', 'Books per year']];
const goalField = (k, label, v) => html`<div class="set"><label for="f-books-${k}">${label}</label><div class="stepper one">
    <input id="f-books-${k}" name="books-${k}" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="Off" aria-label="${label}" value="${v ?? ''}" data-act="set"></div></div>`;

export function settings() {
  const g = L.goalOn(data.settings, today()), sh = data.settings.shortcuts, last = lastExport();
  return html`<h1>Settings</h1>
    <section class="panel"><h2>Daily goal</h2>
      <p class="muted">Whichever you reach first counts. A change applies from today; earlier days keep their goal.</p>
      ${field('goal-pages', GOALS[0][1], g.pages)}${field('goal-minutes', GOALS[1][1], g.minutes)}</section>
    <section class="panel"><h2>Theme</h2>
      <p class="muted">System follows the phone's light or dark appearance.</p>
      <div class="seg three" role="radiogroup" aria-label="Theme">${L.THEMES.map((t) => html`<label><input type="radio" name="theme" value="${t}" data-act="theme"${t === L.themeOf(data.settings) ? ' checked' : ''}><span>${THEME_NAMES[t]}</span></label>`)}</div></section>
    <section class="panel"><h2>Book goals</h2>
      <p class="muted">Books finished in the month or the year. Leave empty for no goal.</p>
      ${BOOKGOALS.map(([k, label]) => goalField(k, label, L.bookGoalsOf(data.settings)[k]))}</section>
    <section class="panel"><h2>Log shortcuts</h2>
      <p class="muted">The two quick buttons in the log window.</p>
      ${SHORTS.map(([k, name, unit]) => html`<div class="pair"><span class="label">${name} (${unit})</span><div class="two">${field(k + '-0', 'First', sh[k][0], 'First ' + name.toLowerCase() + ' shortcut')}${field(k + '-1', 'Second', sh[k][1], 'Second ' + name.toLowerCase() + ' shortcut')}</div></div>`)}
      <p class="msg" id="set-msg" role="alert"></p></section>
    <section class="panel"><h2>Backup</h2>
      <p class="muted">${syncState() ? 'Sync keeps an encrypted copy off this phone. Export now and then as a second copy.' : 'Your data lives only on this phone. Export it now and then and keep the file somewhere safe.'}
        <br>Last backup ${last ? daysAgo(L.diffDays(last, today())) : 'never'}.</p>
      <div class="row">
        <button type="button" class="quiet" data-act="export">Export</button>
        <label class="btn quiet">Import<input type="file" accept="application/json,.json" data-act="import" hidden></label>
      </div>
      <p class="msg" id="backup-msg" role="alert"></p></section>
    ${syncPanel()}`;
}

// Sync: the sync key shows right after Turn on and on Show sync key, never otherwise
let keyShown = false;
export const showKey = (on) => { keyShown = on; };
export const keyIsShown = () => keyShown;
const syncPanel = () => {
  const s = syncState();
  const restore = html`<div class="grp"><h2>Restore from sync</h2>
        <p class="muted">On a new phone, paste the sync key. It replaces everything in the app.</p>
        <input id="sync-restore" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Sync key" aria-label="Sync key to restore">
        <div class="row"><button type="button" class="quiet" data-act="sync-restore">Restore</button></div></div>`;
  if (!s) return html`<section class="panel sync"><h2>Sync</h2>
      <p class="muted">Keeps an encrypted copy of your data on a server you run, so a lost phone loses nothing. The server cannot read it. Paste the server address once; it is not stored in the app's files.</p>
      <input id="sync-server" inputmode="url" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="https://" aria-label="Sync server address">
      <div class="row"><button type="button" data-act="sync-on">Turn on sync</button></div>
      ${restore}
      <p class="msg" id="sync-msg" role="alert"></p></section>`;
  const key = L.syncKey(s.server, s.code);
  return html`<section class="panel sync"><h2>Sync</h2>
      ${s.paused ? '' : html`<p><b>Sync is on.</b></p>`}
      <p class="${s.error || s.paused ? 'msg' : 'muted'}" id="sync-status">${syncStatus()}</p>
      ${keyShown ? html`<p class="muted">This sync key is the only way to restore your data on another phone. Save it in your password manager or Notes. The weekly backup file is a second copy.</p>
      <code class="key" id="sync-key">${key}</code>` : ''}
      <div class="row">${keyShown ? html`<button type="button" class="quiet" data-act="sync-copy">Copy</button>` : ''}
        <button type="button" class="quiet" data-act="sync-show">${keyShown ? 'Hide' : 'Show'} sync key</button>
        ${s.paused ? html`<button type="button" data-act="sync-resume">Resume sync</button>` : ''}
        <button type="button" class="quiet" data-act="sync-off">Turn off sync</button></div>
      ${restore}
      <p class="msg" id="sync-msg" role="alert"></p></section>`;
};

// refresh only the status line (an upload finished while Settings is open)
export function refreshSyncStatus() {
  const el = document.getElementById('sync-status'), s = syncState();
  if (!el || !s) return;
  el.textContent = syncStatus();
  el.className = s.error ? 'msg' : 'muted';
}

// the stored value of a field (steppers start from it, not from what is typed)
export const fieldValue = (name) => {
  const [kind, part] = name.split('-');
  return kind === 'goal' ? L.goalOn(data.settings, today())[part] : data.settings.shortcuts[kind][Number(part)];
};

// apply one field; returns a message for the reader when the value is not a whole number of at least 1
export function setField(name, raw) {
  if (name.startsWith('books-')) { // book-goals: empty turns the goal off
    const n = String(raw).trim() === '' ? null : int(raw);
    if (n !== null && !(n >= 1)) return 'Use a whole number of at least 1, or leave it empty.';
    data.settings = { ...data.settings, bookGoals: { ...L.bookGoalsOf(data.settings), [name.slice(6)]: n } };
    save();
    return '';
  }
  const n = int(raw);
  if (!(n >= 1)) return 'Use a whole number of at least 1.';
  const [kind, part] = name.split('-');
  if (kind === 'goal') {
    const g = L.goalOn(data.settings, today());
    data.settings = L.setGoal(data.settings, today(), part === 'pages' ? n : g.pages, part === 'minutes' ? n : g.minutes);
  } else data.settings.shortcuts[kind][Number(part)] = n;
  save();
  return '';
}
