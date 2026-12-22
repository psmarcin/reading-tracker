import * as L from './logic.js';
import { CHANGES } from './changes.js';
import { KEY } from './store.js';
import { html, fmt } from './ui.js';

// whats-new: the sheet listing what changed, shown once per version after an update and from Settings
export const dlgNews = document.getElementById('news'), VERSION = CHANGES[0].version;
const SEEN = KEY + '-seen'; // the version this device showed last, outside the blob (never exported or synced)
const day = (version) => fmt(version.slice(0, 10).replace(/\./g, '-'));

export function showNews(list) {
  const days = []; // versions of one day share a heading
  for (const c of list) { const d = day(c.version); if (days.at(-1)?.d === d) days.at(-1).items.push(...c.items); else days.push({ d, items: [...c.items] }); }
  dlgNews.innerHTML = String(html`<form method="dialog"><span class="grab" aria-hidden="true"></span>
    <h2 id="news-title">What's new</h2>
    ${days.map((c) => html`<section><h3>${c.d}</h3><ul>${c.items.map((s) => html`<li>${s}</li>`)}</ul></section>`)}
    <div class="actions"><button type="button" data-act="news-close">Close</button></div></form>`);
  dlgNews.showModal();
  dlgNews.focus({ preventScroll: true }); // the sheet itself, so no ring on Close
}

// after the first render. The version is recorded before the sheet shows, so a crash never repeats it;
// with another dialog up (a paused book back) nothing is recorded and the next open tries again.
export function newsOnStart(hasData, busy) {
  let seen;
  try { seen = localStorage.getItem(SEEN); } catch { return; } // ponytail: no storage, no note
  const list = L.unseenChanges(CHANGES, seen, hasData);
  if (list.length && busy) return;
  try { localStorage.setItem(SEEN, VERSION); } catch { return; }
  if (list.length) showNews(list);
}

// --- actions (merged into the app's maps by app.js) ---
export const actions = {
  news() { showNews(CHANGES.slice(0, 5)); },
  'news-close'() { dlgNews.close(); },
};
