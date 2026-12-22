import * as L from './logic.js';
import { data, save, setData, lastExport, EXPORTED, TIMER } from './store.js';
import { today, int, plural, daysAgo, html, render, view, showToast } from './ui.js';
import * as Sync from './sync.js';
import * as Covers from './covers.js';
import * as Badge from './badge.js';
import { VERSION } from './news.js';

const syncState = Sync.state, syncStatus = Sync.status;

// goal and shortcut fields: [label, unit] by field name; `goal-*` change the goal from today, `<kind>-<i>` a shortcut
const GOALS = [['goal-pages', 'Pages a day'], ['goal-minutes', 'Minutes a day']];
const SHORTS = [['book', 'Books', 'pages'], ['audio', 'Audiobooks', 'minutes']];

const field = (name, label, value, aria = label) => html`<div class="set"><label for="f-${name}">${label}</label><div class="stepper">
    <button type="button" class="quiet" data-act="step" data-field="${name}" data-d="-1" aria-label="Less: ${aria}">−</button>
    <input id="f-${name}" name="${name}" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="${aria}" value="${value}" data-act="set">
    <button type="button" class="quiet" data-act="step" data-field="${name}" data-d="1" aria-label="More: ${aria}">+</button></div></div>`;

const THEME_NAMES = { system: 'System', light: 'Light', dark: 'Dark' };
const BAR = { light: '--white', dark: '--navy-950' }; // theme-color per look: the palette entries --bg uses

// Show the reader's theme: data-theme on <html> forces light or dark, none follows the phone.
// The browser bar colour follows: both theme-color metas take the forced colour, or go back to their media queries.
export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme; else delete root.dataset.theme;
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) {
    const own = m.media.includes('dark') ? 'dark' : 'light';
    m.content = getComputedStyle(root).getPropertyValue(BAR[theme === 'light' || theme === 'dark' ? theme : own]).trim();
  }
}

// save the reader's choice and show it at once
export function setTheme(theme) {
  if (!L.THEMES.includes(theme)) return;
  data.settings.theme = theme;
  save();
  applyTheme(theme);
}
export function settings() {
  const g = L.goalOn(data.settings, today()), sh = data.settings.shortcuts, last = lastExport();
  return html`<button type="button" class="back" data-act="goals-back">‹ Back</button>
    <h1>Settings</h1>
    <section class="panel"><h2>Daily goal</h2>
      <p class="muted">Whichever you reach first counts. A change applies from today; earlier days keep their goal.</p>
      ${field('goal-pages', GOALS[0][1], g.pages)}${field('goal-minutes', GOALS[1][1], g.minutes)}</section>
    <section class="panel"><h2>Theme</h2>
      <p class="muted">System follows the phone's light or dark appearance.</p>
      <div class="seg three" role="radiogroup" aria-label="Theme">${L.THEMES.map((t) => html`<label><input type="radio" name="theme" value="${t}" data-act="theme"${t === L.themeOf(data.settings) ? ' checked' : ''}><span>${THEME_NAMES[t]}</span></label>`)}</div></section>
    ${Badge.supported() ? html`<section class="panel"><h2>Badge</h2>
      <div class="set"><label for="f-badge">Badge on the app icon</label><input type="checkbox" switch id="f-badge" data-act="badge"${data.settings.badge ? ' checked' : ''}></div>
      <p class="muted">Shows 1 on the home-screen icon while today's goal isn't met. Needs permission for notifications; the app sends none.</p>
      <p class="msg" id="badge-msg" role="alert"></p></section>` : ''}
    <section class="panel"><h2>Log shortcuts</h2>
      <p class="muted">The two quick buttons in the log window.</p>
      ${SHORTS.map(([k, name, unit]) => html`<div class="pair"><span class="label">${name} (${unit})</span><div class="two">${field(k + '-0', 'First', sh[k][0], 'First ' + name.toLowerCase() + ' shortcut')}${field(k + '-1', 'Second', sh[k][1], 'Second ' + name.toLowerCase() + ' shortcut')}</div></div>`)}
      <p class="msg" id="set-msg" role="alert"></p></section>
    <section class="panel"><h2>Backup</h2>
      <p class="muted">${syncState() ? 'Sync keeps your devices up to date through an encrypted copy on your server. Export now and then as a second copy.' : 'Your data lives only on this phone. Export it now and then and keep the file somewhere safe.'}
        <br>Last backup ${last ? daysAgo(L.diffDays(last, today())) : 'never'}.</p>
      <div class="row">
        <button type="button" class="quiet" data-act="export">Export</button>
        <label class="btn quiet">Import<input type="file" accept="application/json,.json" data-act="import" hidden></label>
      </div>
      <p class="msg" id="backup-msg" role="alert"></p></section>
    ${syncPanel()}
    <section class="panel"><h2>What's new</h2>
      <p class="muted">Version ${VERSION}</p>
      <button type="button" class="quiet" data-act="news">Show what's new</button></section>
    <section class="panel danger-zone"><h2>Danger zone</h2>
      <p class="muted">Deletes every book, entry, cover photo and goal on this phone. Export a backup first.</p>
      <button type="button" class="danger wide" data-act="wipe">Delete all data</button></section>`;
}

// Sync: the sync key shows right after Turn on and on Show sync key, never otherwise (view.keyShown)
const syncPanel = () => {
  const s = syncState();
  const restore = html`<div class="grp"><h2>Link this device</h2>
        <p class="muted">On a new phone or a computer, paste the sync key from your other device. It replaces everything here, and from then on both stay up to date.</p>
        <input id="sync-restore" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Sync key" aria-label="Sync key to link">
        <div class="row"><button type="button" class="quiet" data-act="sync-restore">Link</button></div></div>`;
  if (!s) return html`<section class="panel sync"><h2>Sync</h2>
      <p class="muted">Keeps your phone and computer up to date through an encrypted copy of your data on a server you run, so a lost phone loses nothing. The server cannot read it. Paste the server address once; it is not stored in the app's files.</p>
      <input id="sync-server" inputmode="url" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="https://" aria-label="Sync server address">
      <div class="row"><button type="button" data-act="sync-on">Turn on sync</button></div>
      ${restore}
      <p class="msg" id="sync-msg" role="alert"></p></section>`;
  const key = L.syncKey(s.server, s.code);
  return html`<section class="panel sync"><h2>Sync</h2>
      ${s.paused ? '' : html`<p><b>Sync is on.</b></p>`}
      <p class="${s.error || s.paused || s.conflict ? 'msg' : 'muted'}" id="sync-status">${syncStatus()}</p>
      ${view.keyShown ? html`<p class="muted">This sync key links another phone or computer, and is the only way to get your data back on a new one. Save it in your password manager or Notes. The weekly backup file is a second copy.</p>
      <code class="key" id="sync-key">${key}</code>` : ''}
      <div class="row">${view.keyShown ? html`<button type="button" class="quiet" data-act="sync-copy">Copy</button>` : ''}
        ${s.paused ? '' : html`<button type="button" data-act="sync-now" ${view.syncing ? 'disabled' : ''}>${view.syncing ? 'Syncing…' : 'Sync now'}</button>`}
        <button type="button" class="quiet" data-act="sync-show">${view.keyShown ? 'Hide' : 'Show'} sync key</button>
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
  el.className = s.error || s.conflict ? 'msg' : 'muted';
}

// the stored value of a field (steppers start from it, not from what is typed)
export const fieldValue = (name) => {
  const [kind, part] = name.split('-');
  return kind === 'goal' ? L.goalOn(data.settings, today())[part] : data.settings.shortcuts[kind][Number(part)];
};

// apply one field; returns a message for the reader when the value is not a whole number of at least 1
export function setField(name, raw) {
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

// --- actions: settings fields, backup and sync (merged into the app's maps by app.js) ---

// last export date is kept outside the data blob (see store.js)
const markExported = () => { try { localStorage.setItem(EXPORTED, today()); } catch { /* reminder just stays */ } render(); };

function applySetting(name, raw) {
  const err = setField(name, raw);
  if (!err) { render(); return; }
  const m = document.getElementById('set-msg');
  m.className = 'msg'; m.textContent = err;
}

// replace everything with a checked blob (an import or a sync restore), after asking
const replaceAll = async (blob, from) => {
  if (!confirm('Replace everything in the app with ' + plural(blob.books.length, 'book') + ' and ' + blob.entries.length + (blob.entries.length === 1 ? ' entry' : ' entries') + ' from ' + from + '?')) return false;
  await Covers.adopt(blob.books); // photos to IndexedDB first; one that cannot be stored stays inline
  setData({ version: 2, settings: blob.settings, books: blob.books, entries: blob.entries });
  if (save()) Covers.prune(blob.books.map((b) => b.id)); // only a saved import may drop the old photos
  applyTheme(L.themeOf(data.settings));
  return true;
};

const syncMsg = (text, ok = false) => { const m = document.getElementById('sync-msg'); m.className = ok ? 'msg ok' : 'msg'; m.textContent = text; };
async function restoreSync() {
  const key = L.parseSyncKey(document.getElementById('sync-restore').value);
  if (!key) return syncMsg('That is not a sync key (server address, #, code). Nothing was changed.');
  syncMsg('Looking for the copy…', true);
  const got = await Sync.fetchCopy(key);
  let blob, err = got.error;
  if (!err) try { blob = JSON.parse(got.text); } catch { err = 'The copy is not readable data.'; }
  err ||= L.validateBlob(blob);
  if (err) return syncMsg(err + ' Nothing was changed.');
  if (!(await replaceAll(blob, 'the sync copy'))) return syncMsg('');
  Sync.adopt(key.server, key.code, got.ver, blob); // after the save, which marked the data as changed: this phone now matches the copy
  view.keyShown = false;
  render();
  syncMsg('Linked. This device now stays up to date with this key.', true);
}

async function importFile(input) {
  const msg = document.getElementById('backup-msg');
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  let blob, err;
  try { blob = JSON.parse(await file.text()); } catch { err = 'That file is not a Reading Tracker export.'; }
  err ||= L.validateBlob(blob);
  if (err) { msg.className = 'msg'; msg.textContent = err + ' Nothing was changed.'; return; }
  if (!(await replaceAll(blob, 'this file'))) return;
  render();
  const done = document.getElementById('backup-msg'); // render() replaced the old node
  done.className = 'msg ok';
  done.textContent = 'Imported.';
}

export const actions = {
  'sync-on'() {
    const server = L.parseServer(document.getElementById('sync-server').value);
    if (!server) return syncMsg('That is not an https address. Sync stays off.');
    Sync.turnOn(server);
    view.keyShown = true;
    render();
  },
  'sync-show'() { view.keyShown = !view.keyShown; render(); },
  async 'sync-copy'() {
    const el = document.getElementById('sync-key');
    try { await navigator.clipboard.writeText(el.textContent); syncMsg('Copied.', true); } catch {
      getSelection().selectAllChildren(el);
      syncMsg('Could not copy by itself. The key is selected: copy it from the menu.');
    }
  },
  'sync-off'() {
    if (!confirm('Turn off sync? The copy on the server stays, but it can then only be restored with the sync key you saved.')) return;
    Sync.turnOff();
    view.keyShown = false;
    render();
  },
  'sync-restore': restoreSync,
  async wipe() {
    if (!confirm('Delete all books, entries, photos and goals on this phone? This cannot be undone. Export a backup first if you may want them back.')) return;
    Sync.turnOff(); // first: the empty data must never be uploaded over the server copy, which stays untouched
    await Covers.clear();
    setData(L.emptyData());
    if (!save()) return;
    try { localStorage.removeItem(EXPORTED); localStorage.removeItem(TIMER); } catch { /* ponytail: the markers just stay */ }
    applyTheme(L.themeOf(data.settings));
    view.keyShown = false;
    location.hash = '#/';
    render();
    showToast('All data deleted'); // no snapshot: no Undo
  },
  'sync-resume'() { Sync.resume(); render(); },
  step(el) { // settings steppers
    applySetting(el.dataset.field, String(Math.max(1, fieldValue(el.dataset.field) + Number(el.dataset.d))));
  },
  async export() {
    if (Covers.unreadable(data.books) && !confirm('Photos could not be read. Export without photos?')) return;
    const name = 'reading-tracker-' + today() + '.json';
    const file = new File([JSON.stringify(L.withInlineCovers(data, Covers.map), null, 2)], name, { type: 'application/json' });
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

export const changes = {
  set(el) { applySetting(el.name, el.value); },
  theme(el) { setTheme(el.value); },
  async badge(el) {
    if (!el.checked) { Badge.disable(); return; }
    const err = await Badge.enable();
    const m = document.getElementById('badge-msg');
    if (err) el.checked = false;
    if (m) { m.className = 'msg'; m.textContent = err; }
  },
  import: importFile,
};
