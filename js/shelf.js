import * as L from './logic.js';
import { data } from './store.js';
import { today, html, fmt, plural, pct, cover, starDisplay, render } from './ui.js';

// Year / Month switch and the search text live in memory for the session (not stored).
let view = 'year', query = '';
export const setShelfView = (v) => { view = v === 'month' ? 'month' : 'year'; };
export const setShelfQuery = (q) => { query = q; };

// lower case, no combining marks (NFD), and ł which has no decomposition
export const normalize = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u{300}-\u{36f}]/gu, '').replace(/ł/g, 'l');
const key = (b) => normalize([b.title, b.author, b.series?.name].filter(Boolean).join(' '));

const caption = (b) => html`<span class="cap"><b>${b.title}</b><small>${b.author}</small></span>`;
const card = ({ book }) =>
  html`<a href="#/book/${book.id}" data-q="${key(book)}">${cover(book)}${caption(book)}<span class="meta">${starDisplay(book.rating)}<span>${fmt(book.finishedOn, { day: 'numeric', month: 'short' })}</span></span></a>`;

// L.shelf groups by year; Month regroups the same books by finishedOn.slice(0, 7)
function readGroups() {
  const years = L.shelf(data);
  if (view === 'year') return years.map((g) => ({ label: g.year, books: g.books }));
  const months = [];
  for (const { books } of years) for (const x of books) {
    const m = x.book.finishedOn.slice(0, 7);
    if (months.at(-1)?.m !== m) months.push({ m, label: fmt(m + '-01', { month: 'long', year: 'numeric' }), books: [] });
    months.at(-1).books.push(x);
  }
  return months;
}

// a book saved as To read before that choice was removed sits in the Paused fold: "not started", with Start
const folded = (title, list, line) => list.length ? html`<details class="fold sec"><summary>${title} (${list.length})</summary>${list.map((b) =>
  html`<div class="plain" data-q="${key(b)}">${cover(b)}
    <a class="info" href="#/book/${b.id}"><b>${b.title}</b><br><small>${b.author} · ${line(b)}</small></a>
    ${b.status === 'toread' ? html`<button type="button" data-act="start" data-id="${b.id}" aria-label="Start ${b.title}">Start</button>`
      : html`<button type="button" class="quiet" data-act="resume" data-id="${b.id}">Resume</button>`}</div>`)}</details>` : '';

export function shelfScreen() {
  const year = today().slice(0, 4), sum = L.yearSummary(data, year), groups = readGroups();
  const paused = data.books.filter((b) => b.status === 'paused' || b.status === 'toread');
  const dnf = data.books.filter((b) => b.status === 'dnf');
  const reading = L.readingBooks(data);
  const seg = (v, label) => html`<button type="button" class="quiet" data-act="shelf-view" data-view="${v}" aria-pressed="${view === v}">${label}</button>`;
  return html`<h1>Shelf</h1>
    <div class="lead"><b>${sum.count}</b><span>${sum.count === 1 ? 'book' : 'books'} this year<br>${sum.pages.toLocaleString('en-GB')} pages${sum.rating ? ' · average ★ ' + sum.rating : ''}</span></div>
    <input type="search" id="shelf-q" class="search" data-act="shelf-search" placeholder="Search title, author or series" aria-label="Search the shelf" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="${query}">
    ${reading.length ? html`<section class="sec"><h2 class="year">Currently Reading</h2><div class="grid">${reading.map((b) =>
      html`<a href="#/book/${b.id}" data-q="${key(b)}">${cover(b)}${caption(b)}<span class="meta"><span class="meter" style="flex: 1; margin: 0 .5rem 0 0"><i style="width: ${pct(b)}%"></i></span><span>${pct(b)}%</span></span></a>`)}</div></section>` : ''}
    ${groups.length ? html`<section class="sec"><div class="readhead"><h2 class="year">Read</h2><div class="seg" role="group" aria-label="Group Read by">${seg('year', 'Year')}${seg('month', 'Month')}</div></div>
      ${groups.map((g) => html`<div class="grp"><h2 class="year">${g.label} · ${plural(g.books.length, 'book')}</h2><div class="grid">${g.books.map(card)}</div></div>`)}</section>` : html`<p class="empty">Finished books land here.</p>`}
    ${folded('Paused', paused, (b) => b.status === 'toread' ? 'not started' : b.pausedUntil ? 'back on ' + fmt(b.pausedUntil, { day: 'numeric', month: 'short' }) : 'paused until you resume')}
    ${folded('DNF', dnf, (b) => 'stopped at p. ' + L.currentPage(data, b) + ' of ' + b.totalPages)}
    <p class="empty nomatch" hidden>No book matches.</p>`;
}

// Filter in place: hide cards, then groups and sections left empty. The field itself is never re-rendered.
export function filterShelf(root) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const hit = (el) => words.every((w) => el.dataset.q.includes(w));
  let any = false;
  for (const el of root.querySelectorAll('[data-q]')) { el.hidden = !hit(el); any ||= !el.hidden; }
  for (const g of root.querySelectorAll('.grp')) g.hidden = !g.querySelector('[data-q]:not([hidden])');
  for (const s of root.querySelectorAll('.sec')) {
    s.hidden = !s.querySelector('[data-q]:not([hidden])') && words.length > 0;
    if (s.matches('details')) s.open = words.length > 0 && !s.hidden;
  }
  const none = root.querySelector('.nomatch');
  if (none) none.hidden = any || !words.length;
}

export const actions = { 'shelf-view'(el) { setShelfView(el.dataset.view); render(); } };
export const inputs = { 'shelf-search'(el) { setShelfQuery(el.value); filterShelf(document.getElementById('app')); } };
