import * as L from './logic.js';
import { data, save, setData } from './store.js';
import { today, html, fmt, hm, ordinal, find, clone, cover, rateControl, render, showToast } from './ui.js';

// --- milestone card: one at a time, only when newly reached ---

export const dlgMile = document.getElementById('milestone');
export let pending = null; // milestone waiting for the finish recap to close
export const setPending = (k) => { pending = k; };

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

// --- finish recap: finished, numbers, rating ---

export const dlgRecap = document.getElementById('recap');
dlgRecap.addEventListener('close', () => { const k = pending; pending = null; if (k) setTimeout(() => celebrate(k), 50); });
export const recap = { id: '', step: 1, date: '', rating: null, note: '' };

export function openRecap(book, date) {
  Object.assign(recap, { id: book.id, step: 1, date, rating: book.rating ?? null, note: book.note ?? '' });
  renderRecap();
  dlgRecap.showModal();
}

export function renderRecap() {
  const b = find(recap.id);
  if (!b) return;
  const s = L.finishStats(data, b, recap.date), audio = b.format === 'audio', val = (n) => (audio ? hm(n) : n);
  const lastLogged = L.entriesOf(data, b.id).at(-1)?.date ?? '';
  const dots = html`<div class="dots" aria-hidden="true">${[1, 2, 3].map((i) => html`<i class="${i <= recap.step ? 'on' : ''}"></i>`)}</div>`;
  const later = html`<button type="button" class="link" data-act="recap-cancel">Not finished yet</button>`;
  const body = recap.step === 1
    ? html`${cover(b, 'xl')}<p class="recap-title">Finished.</p><h2>${b.title}</h2>
      <div class="recap-actions"><button type="button" data-act="recap-next">Continue</button>${later}</div>`
    : recap.step === 2
    ? html`<span class="label">You read it in</span><p class="recap-big">${s.days}</p><h2>${s.days === 1 ? 'day' : 'days'}</h2>
      <div class="recap-tiles">
        <div><span class="label">${audio ? 'Listened' : 'Pages'}</span><b>${val(s.pages)}</b><small>about ${val(s.perDay)} a day</small></div>
        <div><span class="label">Best day</span><b>${val(s.best?.read ?? 0)}</b><small>${s.best ? fmt(s.best.date, { weekday: 'short', day: 'numeric', month: 'short' }) : 'not logged'}</small></div>
        <div><span class="label">Reading days</span><b>${s.readingDays}</b><small>of ${s.days}</small></div>
        <div><span class="label">This year</span><b>${ordinal(s.nth)}</b><small>book finished</small></div>
      </div>
      <div class="recap-actions"><button type="button" data-act="recap-next">Continue</button></div>`
    : html`<p class="recap-title" style="color: var(--text); font-size: 2.2rem">How was it?</p>${cover(b, 'm')}
      ${rateControl(recap.rating, 'recap-rate')}<small>Optional. You can change it later.</small>
      <label class="notefield">Note<textarea rows="3" data-act="recap-note" placeholder="One note about this book (optional)">${recap.note}</textarea></label>
      <label>Finished on <input type="date" id="recap-date" min="${lastLogged}" max="${today()}" value="${recap.date}"></label>
      <div class="recap-actions"><button type="button" data-act="recap-done">Done</button>${later}</div>`;
  dlgRecap.innerHTML = html`<div>${dots}${body}</div>`;
}

// --- actions (merged into the app's maps by app.js) ---

export const actions = {
  'milestone-close'() { dlgMile.close(); },
  'recap-next'() { recap.step++; renderRecap(); },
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
    // queue before closing: the recap's close handler shows whatever is pending
    const reached = L.crossed(ms, L.milestones(data, today()));
    if (reached && (!pending || pending.startsWith('pages') || reached.startsWith('books'))) setPending(reached);
    dlgRecap.close();
    render();
    showToast('Added to shelf · ' + b.title, before);
  },
};
export const inputs = { 'recap-note'(el) { recap.note = el.value; } };
// the date field has an id, not a data-act: a day before the last logged day is not taken
export function recapDate(el) {
  if (el.value && !L.validateFinished(data, find(recap.id), el.value, today())) recap.date = el.value; else el.value = recap.date;
}
