import * as L from './logic.js';
import { data, lastExport, liveTimer } from './store.js';
import { today, yesterday, esc, fmt, dayTitle, plural, pct, daysAgo, cover, hm, needLine } from './ui.js';

const FORMAT = { paper: 'Paper', ebook: 'E-book', audio: 'Audiobook' };
const RING = 2 * Math.PI * 40; // circumference of the goal ring (r = 40)

// Currently Reading: one card per reading book in a sideways row
function readingRow(books, t) {
  const running = liveTimer()?.bookId;
  const cards = books.map((b) => {
    const audio = b.format === 'audio', left = b.totalPages - L.currentPage(data, b), est = L.estimatedFinish(data, b, t), need = needLine(b, L.paceNeeded(data, b, t));
    return `<button type="button" class="book card" data-act="log-book" data-id="${esc(b.id)}" aria-label="Log ${esc(b.title)}${b.id === running ? ', timer running' : ''}">${cover(b, 'm')}
      <b class="title">${esc(b.title)}</b>
      <span class="sub"><span>${FORMAT[b.format]}</span><span class="pct">${pct(b)}%</span></span>
      <span class="meter"><i style="width: ${pct(b)}%"></i></span>
      <small>${audio ? hm(left) : left} left${est ? ` · <span class="nw">about ${plural(est.days, 'day')}</span>` : ''}</small>${need ? `<small class="need">${need}</small>` : ''}${b.id === running ? '<small class="timer-mark"><span aria-hidden="true">⏱</span> Timer running</small>' : ''}</button>`;
  }).join('');
  return `<h2 class="label sect">Currently reading</h2><div class="rail">${cards}</div>`;
}

// today's ring, what counted, the streak and the last 7 days as dots
function goalCard(goal, books, t) {
  const p = goal[t] || 0, s = L.currentStreak(goal, t), c = L.countedOn(data, t), g = L.goalOn(data.settings, t);
  const counted = [c.pages && plural(c.pages, 'page'), c.audioMinutes && c.audioMinutes + ' min audio'].filter(Boolean).join(' · ');
  const dots = Array.from({ length: 7 }, (_, i) => L.addDays(t, i - 6)).map((date) => {
    const met = L.isMet(goal[date] || 0), open = date === yesterday() && !goal[date] && books.length > 0;
    const cls = ['dot', met && 'met', open && 'open', date === t && 'today'].filter(Boolean).join(' ');
    return `<button type="button" class="${cls}" data-act="log-day" data-date="${date}" aria-label="${dayTitle(date)}: ${met ? 'goal met' : open ? 'not logged yet' : Math.round((goal[date] || 0) * 100) + '% of the goal'}. Log this day">
      <span class="mark">${met ? '✓' : open ? 'log' : ''}</span><span class="d">${fmt(date, { weekday: 'narrow' })}</span></button>`;
  }).join('');
  return `<section class="goal panel" aria-label="Today's goal">
      <a class="gtop" href="#/log">
        <div class="ring" role="img" aria-label="${Math.round(p * 100)}% of today's goal"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="40"/><circle class="fg" cx="50" cy="50" r="40"${p ? '' : ' stroke-opacity="0"'} stroke-dasharray="${(Math.min(1, p) * RING).toFixed(1)} ${RING.toFixed(1)}"/></svg><b class="num" data-len="${String(Math.round(p * 100)).length}">${Math.round(p * 100)}%</b></div>
        <div class="gtext"><span class="label">Today</span>
          <b class="counted">${counted || 'Nothing logged yet'}</b>
          <small>Goal <span class="nw">${g.pages} pages</span> or <span class="nw">${g.minutes} min</span></small></div>
        <div class="streak"><b class="num">${s.count}</b><small>${s.count === 1 ? 'day' : 'days'} streak${s.nudge ? '<br>yesterday counts' : ''}</small></div>
      </a>
      <div class="dots7" role="group" aria-label="Last 7 days">${dots}</div></section>`;
}

// book-goals: progress of the monthly and yearly goals that are on, under the goal card
function bookGoals(t) {
  const p = L.bookGoalProgress(data, t);
  const row = (g, text) => g && `<div class="bgrow"><span>${g.done} of ${g.goal}${text}</span><span class="meter" role="img" aria-label="${Math.min(100, Math.round(100 * g.done / g.goal))}% of the goal"><i style="width: ${Math.min(100, 100 * g.done / g.goal)}%"></i></span></div>`;
  const rows = [row(p.month, p.month?.goal === 1 ? ' book this month' : ' books this month'), row(p.year, ' this year')].filter(Boolean).join('');
  return rows ? `<section class="bgoals panel" aria-label="Book goals">${rows}</section>` : '';
}

export function home() {
  const t = today(), goal = L.dayProgress(data), books = L.readingBooks(data), r = L.backupDue(lastExport(), goal, t);
  return `${books.length ? readingRow(books, t)
    : `<div class="welcome"><h2>Start with one book</h2><p class="muted">Add what you're reading now. Then log the page you reach each day; the app counts the rest.</p></div>`}
    ${goalCard(goal, books, t)}
    ${bookGoals(t)}
    <p class="center"><a class="btn add" href="#/add">+ Add book</a></p>
    ${r.due ? `<div class="remind"><span>${r.days === null ? 'No backup yet' : 'Last backup ' + daysAgo(r.days)}</span><button type="button" class="quiet" data-act="export">Back up now</button></div>` : ''}`;
}
