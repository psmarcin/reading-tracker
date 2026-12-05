import * as L from './logic.js';
import { data, lastExport, liveTimer } from './store.js';
import * as Sync from './sync.js';
import { today, yesterday, html, raw, fmt, dayTitle, plural, pct, daysAgo, cover, hm, view } from './ui.js';

const FORMAT = { paper: 'Paper', ebook: 'E-book', audio: 'Audiobook' };
const RING = 2 * Math.PI * 40; // circumference of the goal ring (r = 40)

// Reading now: one row per reading book (most recently logged first); a tap opens that book's log window
function readingRows(books, t) {
  const running = liveTimer()?.bookId;
  const rows = books.map((b) => {
    const audio = b.format === 'audio', pos = L.currentPage(data, b), left = b.totalPages - pos, est = L.estimatedFinish(data, b, t), p = L.paceNeeded(data, b, t);
    const loggedToday = L.entriesOf(data, b.id).some((e) => e.date === t);
    // status line: deadline books show today's share of the daily need, the others only that they were logged
    const status = !p ? (loggedToday ? html`<span class="st done"><span aria-hidden="true">✓</span> logged today</span>` : '')
      : p.passed ? html`<span class="st passed">Target passed</span>`
      : html`<span class="nw"><span class="st${p.done ? ' done' : ''}">Today ${p.read} / ${p.need} ${audio ? 'min' : p.need === 1 ? 'page' : 'pages'}${p.done && html` <span aria-hidden="true">✓</span>`}</span> ·</span> <span class="nw">by ${fmt(b.target, { day: 'numeric', month: 'short' })}</span>`;
    return html`<button type="button" class="book card row" data-act="log-book" data-id="${b.id}">${cover(b, 'm')}
      <span class="info"><b class="title">${b.title}</b>
        <span class="bar"><span class="meter"><i style="width: ${pct(b)}%"></i></span><span class="pct">${pct(b)}%</span></span>
        <span class="pos">${audio ? hm(pos) + ' of ' + hm(b.totalPages) : 'p. ' + pos + ' of ' + b.totalPages}</span>
        ${status && html`<span class="status">${status}</span>`}
        <small class="est">${audio ? hm(left) : left} left${est && html` · <span class="nw">about ${plural(est.days, 'day')}</span>`}</small>
        ${b.id === running && html`<small class="timer-mark"><span aria-hidden="true">⏱</span> Timer running</small>`}</span>
      <span class="chev" aria-hidden="true">›</span></button>`;
  });
  return html`<h2 class="label sect">Reading now</h2><div class="reading">${rows}</div>`;
}

// the amount that keeps today's streak, in the unit of the books being read (minutes for audiobooks only, pages for none, both when mixed)
function streakLine(n, books) {
  if (n.state === 'met') return "Today's goal is done";
  const audio = books.filter((b) => b.format === 'audio').length;
  const amount = audio === books.length && audio ? n.minutes + ' min' : audio ? plural(n.pages, 'page') + ' or ' + n.minutes + ' min' : plural(n.pages, 'page');
  return amount + (n.state === 'keep' ? ' keeps your streak' : n.state === 'nudge' ? ' makes today count' : ' starts a streak');
}

// hero: streak number, today's ring, what keeps the streak, and the last 7 days as dots
function goalCard(goal, books, t) {
  const p = goal[t] || 0, s = L.currentStreak(goal, t), c = L.countedOn(data, t), g = L.goalOn(data.settings, t), n = L.streakNeed(goal, s, g, t);
  const counted = [c.pages && plural(c.pages, 'page'), c.audioMinutes && c.audioMinutes + ' min audio'].filter(Boolean).join(' · ');
  const dots = Array.from({ length: 7 }, (_, i) => L.addDays(t, i - 6)).map((date) => {
    const met = L.isMet(goal[date] || 0), open = date === yesterday() && !goal[date] && books.length > 0;
    const cls = ['dot', met && 'met', open && 'open', date === t && 'today'].filter(Boolean).join(' ');
    return html`<button type="button" class="${cls}" data-act="log-day" data-date="${date}"><span class="sr">${dayTitle(date)}: ${met ? 'goal met' : open ? 'not logged yet' : L.sharePct(goal[date] || 0) + '% of the goal'}. Log this day</span>
      <span class="mark" aria-hidden="true">${met ? '✓' : open ? 'log' : ''}</span><span class="d" aria-hidden="true">${fmt(date, { weekday: 'narrow' })}</span></button>`;
  });
  return html`<section class="goal panel" aria-label="Today's goal">
      <a class="gtop" href="#/calendar">
        <div class="streak"><span class="sn"><b class="num">${s.count}</b><small>${s.count === 1 ? 'day' : 'days'}</small></span>
          <small class="slab">Reading streak · best ${L.longestStreak(goal)}${s.nudge && html`<br>yesterday counts`}</small></div>
        <div class="ring" role="img" aria-label="${L.sharePct(p)}% of today's goal"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="40"/><circle class="fg" cx="50" cy="50" r="40"${p ? '' : raw(' stroke-opacity="0"')} stroke-dasharray="${(Math.min(1, p) * RING).toFixed(1)} ${RING.toFixed(1)}"/></svg><b class="num" data-len="${String(L.sharePct(p)).length}">${L.sharePct(p)}%</b></div>
      </a>
      <div class="sline"><b class="need-now" data-state="${n.state}">${streakLine(n, books)}</b>
        <small class="counted">${counted || 'Nothing logged yet'}</small>
        <small>Goal <span class="nw">${g.pages} pages</span> or <span class="nw">${g.minutes} min</span></small></div>
      <div class="dots7" role="group" aria-label="Last 7 days">${dots}</div></section>`;
}

// book-goals: progress of the monthly and yearly goals that are on, under the reading list; each row links to its page on the Goals tab
function bookGoals(t) {
  const p = L.bookGoalProgress(data, t);
  const row = (g, text, href, reached = false) => g && html`<a class="bgrow" href="${href}"><span>${g.done} of ${g.goal}${text}</span>${reached && g.done >= g.goal && html`<small class="reached">Goal reached</small>`}<span class="meter" role="img" aria-label="${Math.min(100, Math.round(100 * g.done / g.goal))}% of the goal"><i style="width: ${Math.min(100, 100 * g.done / g.goal)}%"></i></span></a>`;
  const rows = [row(p.month, p.month?.goal === 1 ? ' book this month' : ' books this month', '#/month/' + t.slice(0, 7)), row(p.year, ' this year', '#/year/' + t.slice(0, 4), true)].filter(Boolean);
  return rows.length ? html`<section class="bgoals panel" aria-label="Book goals">${rows}</section>` : '';
}

// desktop (mouse or trackpad) has no pull to refresh: a Sync now button at the top right instead, shown only with a fine pointer (style.css)
const SYNC_ICON = raw('<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 2.5v4.2h-4.2M6 21.5v-4.2h4.2"/></svg>');
function syncButton() {
  const s = Sync.state();
  if (!s) return '';
  const tip = 'Sync now' + (s.lastOk ? ' (last synced ' + L.syncAgo(s.lastOk, Date.now()) + ')' : '');
  return html`<button type="button" class="quiet syncnow${view.syncing ? ' spin' : ''}" data-act="sync-now" aria-label="Sync now" title="${tip}" ${view.syncing ? 'disabled' : ''}>${SYNC_ICON}</button>`;
}

export function home() {
  const t = today(), goal = L.dayProgress(data), books = L.readingBooks(data), r = L.backupDue(lastExport(), goal, t);
  return html`${syncButton()}${goalCard(goal, books, t)}
    ${books.length ? readingRows(books, t)
    : html`<div class="welcome"><h2>Start with one book</h2><p class="muted">Add what you're reading now. Then log the page you reach each day; the app counts the rest.</p><p class="center"><a class="btn add" href="#/add">+ Add book</a></p></div>`}
    ${bookGoals(t)}    ${r.due && html`<div class="remind"><span>${r.days === null ? 'No backup yet' : 'Last backup ' + daysAgo(r.days)}</span><button type="button" class="quiet" data-act="export">Back up now</button></div>`}`;
}
