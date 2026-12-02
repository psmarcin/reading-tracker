import * as L from './logic.js';
import { data } from './store.js';
import { today, esc, fmt, plural, pct, cover, starLine } from './ui.js';

export function shelfScreen() {
  const year = today().slice(0, 4), sum = L.yearSummary(data, year), groups = L.shelf(data);
  const abandoned = data.books.filter((b) => b.status === 'abandoned');
  const finished = groups.map((g) => `<h2 class="year">${g.year} · ${plural(g.books.length, 'book')}</h2><div class="grid">${g.books.map(({ book }) =>
    `<a href="#/book/${book.id}" aria-label="${esc(book.title)}">${cover(book)}<span class="meta">${starLine(book.rating)}<span>${fmt(book.finishedOn, { day: 'numeric', month: 'short' })}</span></span></a>`).join('')}</div>`).join('');
  const reading = L.readingBooks(data);
  return `<h1>Shelf</h1>
    <div class="lead"><b>${sum.count}</b><span>${sum.count === 1 ? 'book' : 'books'} this year<br>${sum.pages.toLocaleString('en-GB')} pages${sum.rating ? ' · average ★ ' + sum.rating : ''}</span></div>
    ${reading.length ? `<h2 class="year">Reading now</h2><div class="grid">${reading.map((b) =>
      `<a href="#/book/${b.id}" aria-label="${esc(b.title)}, ${pct(b)}% read">${cover(b)}<span class="meta"><span class="meter" style="flex: 1; margin: 0 .5rem 0 0"><i style="width: ${pct(b)}%"></i></span><span>${pct(b)}%</span></span></a>`).join('')}</div>` : ''}
    ${finished || '<p class="empty">Finished books land here.</p>'}
    ${abandoned.length ? '<h2 class="year">Abandoned</h2>' + abandoned.map((b) => `<div class="plain">${cover(b)}
      <a class="info" href="#/book/${b.id}"><b>${esc(b.title)}</b><br><small>stopped at p. ${L.currentPage(data, b)} of ${b.totalPages}</small></a>
      <button type="button" class="quiet" data-act="resume" data-id="${b.id}">Resume</button></div>`).join('') : ''}`;
}
