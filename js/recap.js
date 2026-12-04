import * as L from './logic.js';
import { data, save, setData } from './store.js';
import { today, html, find, clone, cover, rateControl, render, showToast, view } from './ui.js';

// --- milestone card: one at a time, only when newly reached ---

export const dlgMile = document.getElementById('milestone');

const MILESTONE_TEXT = {
  streak: (n) => [n, 'days in a row', { 7: 'A whole week of reading.', 30: 'A month without missing a day.', 100: 'A hundred days. Remarkable.', 365: 'A full year, every single day.' }[n]],
  pages: (n) => [n.toLocaleString('en-GB'), 'pages read', 'Counted since you started tracking.'],
  books: (n) => [n, 'books this year', n === 10 ? 'Double digits.' : 'What a year.'],
};

export function celebrate(key) {
  if (!key) return;
  const [kind, ...rest] = key.split(':');
  const [big, unit, line] = MILESTONE_TEXT[kind](Number(rest.at(-1)));
  dlgMile.innerHTML = html`<div><span class="label">Milestone</span><p class="recap-big">${big}</p><h2>${unit}</h2><p class="muted">${line}</p>
    <div class="recap-actions"><button type="button" data-act="milestone-close">Continue</button></div></div>`;
  dlgMile.showModal();
}

// --- finish sheet: rating, note and date on one bottom sheet ---

export const dlgRecap = document.getElementById('recap');
dlgRecap.addEventListener('close', () => { dlgRecap.style.removeProperty('--kb'); dlgRecap.style.removeProperty('--vvh'); const k = view.recapPending; view.recapPending = null; if (k) setTimeout(() => celebrate(k), 50); });
dlgRecap.addEventListener('click', (e) => { if (e.target === dlgRecap) dlgRecap.close(); }); // tap on the backdrop means Not finished yet
export const recap = { id: '', date: '', rating: null, note: '' };

export function openRecap(book, date) {
  Object.assign(recap, { id: book.id, date, rating: book.rating ?? null, note: book.note ?? '' });
  renderRecap();
  dlgRecap.showModal();
  dlgRecap.focus(); // the sheet itself, so no ring on the first button; Tab still reaches every control
}

export function renderRecap() {
  const b = find(recap.id);
  if (!b) return;
  const lastLogged = L.entriesOf(data, b.id).at(-1)?.date ?? '';
  dlgRecap.innerHTML = html`<form method="dialog"><span class="grab" aria-hidden="true"></span>
    <header>${cover(b, 'm')}<div class="who"><h2 id="recap-title">${b.title}</h2><small class="muted">${b.author}</small></div>
      <button type="button" class="x" data-act="recap-cancel" aria-label="Close">×</button></header>
    <p class="finishq">How was it?</p>
    ${rateControl(recap.rating, 'recap-rate')}
    <label class="notefield">Note<textarea rows="3" data-act="recap-note" placeholder="One note about this book (optional)">${recap.note}</textarea></label>
    <label class="finishdate">Finished on <input type="date" id="recap-date" min="${lastLogged}" max="${today()}" value="${recap.date}"></label>
    <div class="actions"><button type="button" class="save" data-act="recap-done">Done</button><button type="button" class="quiet" data-act="recap-cancel">Not finished yet</button></div>
  </form>`;
}

// --- actions (merged into the app's maps by app.js) ---

export const actions = {
  'milestone-close'() { dlgMile.close(); },
  'recap-cancel'() { dlgRecap.close(); },
  'recap-rate'(el) { recap.rating = L.rateStep(recap.rating, Number(el.dataset.n) || 0, Number(el.dataset.q) || 0); renderRecap(); },
  'recap-done'() {
    const b = find(recap.id), picked = document.getElementById('recap-date')?.value;
    const before = clone(data), ms = L.milestones(data, today());
    const on = picked && !L.validateFinished(data, b, picked, today()) ? picked : recap.date;
    setData(L.setStatus(data, b.id, 'finished', on));
    setData(L.finishRest(data, find(b.id), on)); // the rest of the book counts on the finish day
    find(b.id).rating = recap.rating;
    find(b.id).note = recap.note.trim();
    save();
    // queue before closing: the sheet's close handler shows whatever is pending
    const reached = L.crossed(ms, L.milestones(data, today()));
    if (reached && (!view.recapPending || view.recapPending.startsWith('pages') || reached.startsWith('books'))) view.recapPending = reached;
    dlgRecap.close();
    render();
    showToast('Added to Books · ' + b.title, before);
  },
};
export const inputs = { 'recap-note'(el) { recap.note = el.value; } };
// the date field has an id, not a data-act: a day before the last logged day is not taken
export function recapDate(el) {
  if (el.value && !L.validateFinished(data, find(recap.id), el.value, today())) recap.date = el.value; else el.value = recap.date;
}
