import * as L from './logic.js';
import { data, lastExport } from './store.js';
import { today, yesterday, esc, fmt, dayTitle, plural, pct, daysAgo, cover } from './ui.js';

export function home() {
  const t = today(), days = L.pagesByDay(data), goal = L.dayProgress(data), books = L.readingBooks(data); // days: pages, goal: share of the daily goal
  const last7 = L.lastDays(days, t, 7), sum = last7.reduce((n, x) => n + x.pages, 0), max = Math.max(1, ...last7.map((x) => x.pages));
  const s = L.currentStreak(goal, t), yOpen = !L.isMet(goal[yesterday()] || 0) && books.length > 0;
  const status = !books.length && !sum ? 'Your week fills up here as you read.'
    : yOpen ? `${fmt(yesterday(), { weekday: 'long' })} is open. Tap it to log last night.`
    : days[t] ? `${plural(days[t], 'page')} today. Nice.`
    : `${last7.filter((x) => x.pages).length} of 7 days with reading.`;
  const bars = last7.map(({ date, pages }) => {
    const open = date === yesterday() && !pages && books.length > 0;
    const cls = [date === t && 'today', open && 'open'].filter(Boolean).join(' ');
    return `<button type="button" class="${cls}" data-act="log-day" data-date="${date}" aria-label="${dayTitle(date)}: ${plural(pages, 'page')}. Log this day">
      <span class="n">${pages || (open ? 'log' : '')}</span>
      <span class="track"><span class="fill" style="height: ${pages ? Math.max(8, (pages / max) * 100) : 0}%"></span></span>
      <span class="d">${fmt(date, { weekday: 'narrow' })}</span></button>`;
  }).join('');
  const tiles = [
    ['Today', days[t] || 0, days[t] ? 'pages read' : 'nothing yet'],
    ['Streak', s.count, s.nudge ? 'yesterday still counts' : s.count ? (s.count === 1 ? 'day' : 'days in a row') : 'starts with a full goal'],
    ['This year', L.daysReadInYear(goal, t), 'goal days'],
  ].map(([l, v, sub]) => `<div><span class="label">${l}</span><b>${v}</b><small>${sub}</small></div>`).join('');
  const list = books.map((b) => {
    const left = b.totalPages - L.currentPage(data, b), est = L.estimatedFinish(data, b, t);
    return `<button type="button" class="book" data-act="log-book" data-id="${b.id}">${cover(b)}
      <span class="info"><span class="t"><b>${esc(b.title)}</b><span>${pct(b)}%</span></span>
      <span class="meter"><i style="width: ${pct(b)}%"></i></span>
      <small>${left} left${est ? ' · done in about ' + plural(est.days, 'day') : ''}</small></span></button>`;
  }).join('');
  return `<section class="hero" aria-label="Last 7 days">
      <div class="top"><div><span class="label">Last 7 days</span><div class="big num">${sum}<small>${sum === 1 ? 'page' : 'pages'}</small></div></div>
      <span class="label" style="text-align: right">${fmt(t, { weekday: 'short' })}<br>${fmt(t, { day: 'numeric', month: 'short' })}</span></div>
      <p class="status">${status}</p>
      <div class="bars">${bars}</div>
    </section>
    <div class="tiles">${tiles}</div>
    ${(() => { const r = L.backupDue(lastExport(), goal, t); return r.due ? `<div class="remind"><span>${r.days === null ? 'No backup yet' : 'Last backup ' + daysAgo(r.days)}</span><button type="button" class="quiet" data-act="export">Export</button></div>` : ''; })()}
    ${books.length ? `<h2 class="label">Reading now</h2><div class="books">${list}</div>
      <p class="center"><a class="btn quiet" href="#/add">+ Add book</a></p>`
    : `<div class="welcome"><h2>Start with one book</h2><p class="muted">Add what you're reading now. Then log the page you reach each day; the app counts the rest.</p><p><a class="btn" href="#/add">Add a book</a></p></div>`}`;
}
