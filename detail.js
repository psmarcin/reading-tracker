import * as L from './logic.js';
import { data } from './store.js';
import { esc, fmt, find, pct, shortDay, cover, rateButtons } from './ui.js';

export let editDay = null; // {id, date} of the log row being edited on a book page
export const setEditDay = (e) => { editDay = e; };

export function detail(id) {
  const b = find(id);
  if (!b) return '<p class="empty">Book not found.</p><p class="center"><a class="btn" href="#/">Back</a></p>';
  const log = L.bookLog(data, b).reverse();
  const state = b.status === 'finished'
    ? `<p class="muted">Read · ${fmt(b.finishedOn)}</p>${rateButtons(b.rating, 'rate', b.id)}`
    : `<p class="muted">${b.status === 'dnf' ? 'DNF at' : b.status === 'paused' ? 'Paused at' : 'On'} page ${L.currentPage(data, b)} of ${b.totalPages} (${pct(b)}%)</p>`;
  const actions = {
    reading: `<button type="button" data-act="finish" data-id="${b.id}">Mark finished</button>
      <button type="button" class="quiet" data-act="dnf" data-id="${b.id}">DNF</button>`,
    paused: `<button type="button" data-act="resume" data-id="${b.id}">Resume</button>`,
    dnf: `<button type="button" data-act="resume" data-id="${b.id}">Resume</button>`,
    finished: '',
  }[b.status];
  return `<a class="back" href="${b.status === 'reading' ? '#/' : '#/shelf'}">‹ Back</a>
    <div class="dhead">${cover(b, 'm')}<div><h1>${esc(b.title)}</h1>${state}</div></div>
    <div class="row">${actions}</div>
    <details class="edit"><summary>Edit title or pages</summary>
    <form data-act="edit" data-id="${b.id}" class="stack" novalidate>
      <label>Title <input name="title" autocomplete="off" value="${esc(b.title)}" required></label>
      <label>Total pages <input name="totalPages" inputmode="numeric" pattern="[0-9]*" autocomplete="off" value="${b.totalPages}" required></label>
      <p class="msg" role="alert"></p>
      <div class="row"><button class="quiet">Save changes</button></div>
    </form>
    </details>
    <h2 class="year">Log</h2>
    ${log.length ? `<table>
      <thead><tr><th>Day</th><th>Page</th><th>Read</th><th></th></tr></thead>
      <tbody>${log.map((r) => editDay?.id === b.id && editDay.date === r.date
        ? `<tr><td class="day">${shortDay(r.date)}</td><td colspan="3"><form class="inline" data-act="edit-day-save" data-id="${b.id}" data-date="${r.date}" novalidate>
            <input name="day" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Page reached on ${fmt(r.date)}" value="${r.page}">
            <button>Save</button><button type="button" class="quiet" data-act="edit-day-cancel">Cancel</button>
            <p class="msg" role="alert"></p></form></td></tr>`
        : `<tr data-act="edit-day" data-id="${b.id}" data-date="${r.date}"><td class="day">${shortDay(r.date)}</td>
          <td><button type="button" class="cell" data-act="edit-day" data-id="${b.id}" data-date="${r.date}" aria-label="Edit page for ${fmt(r.date)}">${r.page}</button></td><td>+${r.read}</td>
          <td><button type="button" class="x" data-act="del-entry" data-id="${b.id}" data-date="${r.date}" aria-label="Delete entry for ${fmt(r.date)}">×</button></td></tr>`).join('')}</tbody>
    </table>` : '<p class="muted">Nothing logged yet.</p>'}
    <p class="center"><button type="button" class="danger" data-act="del-book" data-id="${b.id}">Delete book</button></p>`;
}
