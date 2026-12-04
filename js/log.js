import * as L from './logic.js';
import { data } from './store.js';
import { today, yesterday, html, dayTitle, render, view } from './ui.js';
import { entryRow } from './calendar.js'; // rows and the edit sheet are the Calendar's

// Reading log: every logged day, newest first, 30 at a time. Opened from the Calendar; an entry opens the Calendar's edit sheet.

const PAGE = 30;
const dayLabel = (d) => (d === today() ? 'Today' : d === yesterday() ? 'Yesterday' : d.slice(0, 4) === today().slice(0, 4) ? dayTitle(d) : dayTitle(d) + ' ' + d.slice(0, 4));

export function logScreen() {
  const share = L.dayProgress(data), rows = {};
  for (const b of data.books) for (const r of L.bookLog(data, b)) (rows[r.date] ||= []).push(entryRow({ book: b, read: r.read, minutes: r.minutes }, r.date));
  const dates = Object.keys(rows).sort().reverse(), list = dates.slice(0, view.logShown);
  const days = list.map((d) => {
    const p = share[d] || 0, met = L.isMet(p);
    return html`<section class="panel dayp" aria-label="${dayTitle(d)}"><header><h2>${dayLabel(d)}</h2><span class="share${met ? ' met' : ''}">${met ? '✓ ' : ''}${Math.round(p * 100)}%${met ? html`<span class="sr"> goal met</span>` : ''}</span></header>${rows[d]}</section>`;
  });
  return html`<button type="button" class="back" data-act="log-back">‹ Back</button><h1>Reading log</h1>
    ${days.length ? days : html`<p class="empty">Nothing logged yet.</p>`}
    ${dates.length > view.logShown ? html`<p class="center"><button type="button" class="quiet" data-act="log-more">Show older</button></p>` : ''}`;
}

export const actions = { 'log-more'() { view.logShown += PAGE; render(); } };
