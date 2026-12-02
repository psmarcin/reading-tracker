import * as L from './logic.js';
import { data, save, lastExport } from './store.js';
import { today, int, daysAgo } from './ui.js';

// goal and shortcut fields: [label, unit] by field name; `goal-*` change the goal from today, `<kind>-<i>` a shortcut
const GOALS = [['goal-pages', 'Pages a day'], ['goal-minutes', 'Minutes a day']];
const SHORTS = [['book', 'Books', 'pages'], ['audio', 'Audiobooks', 'minutes']];

const field = (name, label, value, aria = label) => `<div class="set"><label for="f-${name}">${label}</label><div class="stepper">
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
const goalField = (k, label, v) => `<div class="set"><label for="f-books-${k}">${label}</label><div class="stepper one">
    <input id="f-books-${k}" name="books-${k}" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="Off" aria-label="${label}" value="${v ?? ''}" data-act="set"></div></div>`;

export function settings() {
  const g = L.goalOn(data.settings, today()), sh = data.settings.shortcuts, last = lastExport();
  return `<h1>Settings</h1>
    <section class="panel"><h2>Daily goal</h2>
      <p class="muted">Whichever you reach first counts. A change applies from today; earlier days keep their goal.</p>
      ${field('goal-pages', GOALS[0][1], g.pages)}${field('goal-minutes', GOALS[1][1], g.minutes)}</section>
    <section class="panel"><h2>Theme</h2>
      <p class="muted">System follows the phone's light or dark appearance.</p>
      <div class="seg three" role="radiogroup" aria-label="Theme">${L.THEMES.map((t) => `<label><input type="radio" name="theme" value="${t}" data-act="theme"${t === L.themeOf(data.settings) ? ' checked' : ''}><span>${THEME_NAMES[t]}</span></label>`).join('')}</div></section>
    <section class="panel"><h2>Book goals</h2>
      <p class="muted">Books finished in the month or the year. Leave empty for no goal.</p>
      ${BOOKGOALS.map(([k, label]) => goalField(k, label, L.bookGoalsOf(data.settings)[k])).join('')}</section>
    <section class="panel"><h2>Log shortcuts</h2>
      <p class="muted">The two quick buttons in the log window.</p>
      ${SHORTS.map(([k, name, unit]) => `<div class="pair"><span class="label">${name} (${unit})</span><div class="two">${field(k + '-0', 'First', sh[k][0], 'First ' + name.toLowerCase() + ' shortcut')}${field(k + '-1', 'Second', sh[k][1], 'Second ' + name.toLowerCase() + ' shortcut')}</div></div>`).join('')}
      <p class="msg" id="set-msg" role="alert"></p></section>
    <section class="panel"><h2>Backup</h2>
      <p class="muted">Your data lives only on this phone. Export it now and then and keep the file somewhere safe.
        <br>Last backup ${last ? daysAgo(L.diffDays(last, today())) : 'never'}.</p>
      <div class="row">
        <button type="button" class="quiet" data-act="export">Export</button>
        <label class="btn quiet">Import<input type="file" accept="application/json,.json" data-act="import" hidden></label>
      </div>
      <p class="msg" id="backup-msg" role="alert"></p></section>`;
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
