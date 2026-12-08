import * as L from './logic.js';
import { data, save, setData } from './store.js';
import { today, html, find, clone, cover, rateControl, render, showToast, view, hm, plural, starDisplay } from './ui.js';

// --- milestone card: one at a time, only when newly reached ---

export const dlgMile = document.getElementById('milestone');

const MILESTONE_TEXT = {
  streak: (n) => [n, 'days in a row', L.STREAK_LINES[n]],
  pages: (n) => [n.toLocaleString('en-GB'), 'pages read', 'Counted since you started tracking.'],
  books: (n) => [n, 'books this year', n === 10 ? 'Double digits.' : 'What a year.'],
};

// full-screen card for today's goal: the flame, the streak after this save, a four-day track (ponytail: own CSS confetti, no library)
const FLAME = html`<svg class="flame" viewBox="0 0 100 120" aria-hidden="true"><path d="M50 6C54 30 82 44 82 76 82 100 68 114 50 114 32 114 18 100 18 76 18 58 28 50 34 38 36 48 42 52 46 52 44 36 44 20 50 6Z" fill="var(--accent)"/><path d="M50 112C38 112 32 102 32 92 32 80 42 74 46 62 56 72 68 80 68 92 68 102 62 112 50 112Z" fill="var(--star)"/></svg>`;
function celebrateDay() {
  const n = L.currentStreak(L.dayProgress(data), today()).count;
  const track = [n - 1, n, n + 1, n + 2].filter((d) => d > 0).map((d) => html`<i class="${d < n ? 'done' : d === n ? 'done now' : ''}">${d}</i>`);
  dlgMile.setAttribute('aria-label', 'Streak');
  dlgMile.innerHTML = html`<div><span class="confetti" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => html`<b style="--i:${i}"></b>`)}</span>
    ${FLAME}<p class="recap-big pop">${n}</p><h2>${n === 1 ? 'day streak' : 'days in a row'}</h2>
    <p class="muted">Today's goal reached${L.STREAK_LINES[n] ? ' · ' + L.STREAK_LINES[n] : ''}</p>
    <p class="track" aria-hidden="true">${track}</p>
    <div class="recap-actions"><button type="button" data-act="milestone-close">Tap to continue</button></div></div>`;
  dlgMile.showModal();
  dlgMile.focus(); // the card itself, so no ring on its button
}

export function celebrate(key) {
  if (!key) return;
  dlgMile.setAttribute('aria-label', 'Milestone');
  if (key.startsWith('day:')) return celebrateDay();
  const [kind, ...rest] = key.split(':');
  const [big, unit, line] = MILESTONE_TEXT[kind](Number(rest.at(-1)));
  dlgMile.innerHTML = html`<div><span class="label">Milestone</span><p class="recap-big">${big}</p><h2>${unit}</h2><p class="muted">${line}</p>
    <div class="recap-actions"><button type="button" data-act="milestone-close">Continue</button></div></div>`;
  dlgMile.showModal();
  dlgMile.focus(); // the card itself, so no ring on its button
}

dlgMile.addEventListener('click', () => dlgMile.close()); // tap anywhere on the card

// finish card: confetti, the cover, Congratulations, what it took, and the year's count; a milestone crossed with the
// finish (today's goal, a streak, pages, the 10th book) is one more line here, so finishing shows one card
const milestoneLine = (key) => {
  if (!key) return '';
  const [kind, ...rest] = key.split(':'), n = Number(rest.at(-1));
  if (kind === 'day') { const s = L.currentStreak(L.dayProgress(data), today()).count; return "Today's goal reached · " + (s === 1 ? '1 day streak' : s + ' days in a row'); }
  if (kind === 'books') return MILESTONE_TEXT.books(n)[2];
  const [big, unit] = MILESTONE_TEXT[kind](n);
  return 'Milestone: ' + big + ' ' + unit;
};
function celebrateFinish(id, key) {
  const b = find(id);
  if (!b || b.status !== 'finished') return celebrate(key);
  const s = L.finishSummary(data, b), y = s.year === today().slice(0, 4) ? 'this year' : 'in ' + s.year;
  const amount = b.format === 'audio' ? hm(s.amount) + ' listened' : plural(s.amount, 'page');
  dlgMile.setAttribute('aria-label', 'Book finished');
  dlgMile.innerHTML = html`<div class="finished"><span class="confetti burst" aria-hidden="true">${Array.from({ length: 44 }, () => html`<b style="--x:${(Math.random() * 100).toFixed(1)}%;--d:${(Math.random() * 1.4).toFixed(2)}s;--t:${(2.2 + Math.random() * 1.8).toFixed(2)}s;--dx:${((Math.random() - 0.5) * 9).toFixed(1)}rem"></b>`)}</span>
    ${cover(b, 'l')}<h2 class="pop">Congratulations!</h2>
    <p class="fwho">You finished <b>${b.title}</b></p>
    <p class="muted">${amount} in ${plural(s.days, 'day')}</p>
    ${b.rating ? starDisplay(b.rating) : ''}
    <p class="fcount"><b class="num">${s.count}</b> ${s.count === 1 ? 'book' : 'books'} ${y}</p>
    ${milestoneLine(key) ? html`<p class="muted fmile">${milestoneLine(key)}</p>` : ''}
    <div class="recap-actions"><button type="button" data-act="milestone-close">Tap to continue</button></div></div>`;
  dlgMile.showModal();
  dlgMile.focus(); // the card itself, so no ring on its button
}

// --- finish sheet: rating, note and date on one bottom sheet ---

export const dlgRecap = document.getElementById('recap');
let finishedId = ''; // set by Done: the finish card shows when the sheet has closed
dlgRecap.addEventListener('close', () => {
  dlgRecap.style.removeProperty('--kb'); dlgRecap.style.removeProperty('--vvh');
  const k = view.recapPending, f = finishedId; view.recapPending = null; finishedId = '';
  if (f) setTimeout(() => celebrateFinish(f, k), 50); else if (k) setTimeout(() => celebrate(k), 50);
});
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
    if (reached && (!view.recapPending || view.recapPending.startsWith('pages') || reached.startsWith('books') || (reached.startsWith('day') && !view.recapPending.startsWith('books')))) view.recapPending = reached;
    finishedId = b.id;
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
