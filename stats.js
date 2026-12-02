import * as L from './logic.js';
import { data, lastExport } from './store.js';
import { today, esc, fmt, plural, daysAgo } from './ui.js';

export let statsMonth = null; // month shown in the stats calendar; null = this month, reset when leaving Stats
export const setStatsMonth = (m) => { statsMonth = m; };

export function stats() {
  const t = today(), days = L.pagesByDay(data), goal = L.dayProgress(data), tot = L.totals(days, t);
  const wk = L.weeklyTotals(days, t, 12), wmax = Math.max(1, ...wk.map((w) => w.pages)), first = wk[0].pages, now = wk.at(-1).pages, last = wk.at(-2).pages;
  // compare the last full week, not the week that may have just started
  const change = first && last ? Math.round(((last - first) / first) * 100) : null;
  const month = statsMonth ?? t.slice(0, 7), firstMonth = data.entries.reduce((m, e) => (e.date < m ? e.date : m), t).slice(0, 7);
  const md = L.monthDays(days, t, month), past = md.filter((x) => !x.future), mmax = Math.max(1, ...md.map((x) => x.pages));
  const monthPages = md.reduce((n, x) => n + x.pages, 0);
  const monthName = fmt(month + '-01', month.slice(0, 4) === t.slice(0, 4) ? { month: 'long' } : { month: 'long', year: 'numeric' });
  const books = L.readingBooks(data);
  return `<h1>Stats</h1>
    <section class="panel"><div class="row" style="justify-content: space-between"><span class="label">Pages per week</span><span class="label">last 12 weeks</span></div>
      <div><span class="num" style="font-size: 2.1rem">${now}</span> <span class="label">this week</span>
        ${change === null ? '' : `<br><span class="${change > 0 ? 'pos' : 'label'}">Last week ${change >= 0 ? '+' : ''}${change}% vs ${fmt(wk[0].from, { day: 'numeric', month: 'short' })}</span>`}</div>
      <div class="wk" role="img" aria-label="Pages per week for 12 weeks, this week ${now}">${wk.map((w, i) => `<i class="${i === 11 ? 'now' : ''}" style="height: ${Math.max(2, (w.pages / wmax) * 100)}%"></i>`).join('')}</div>
      <div class="axis"><span>${fmt(wk[0].from, { day: 'numeric', month: 'short' })}</span><span>this week</span></div></section>
    <section class="panel"><div class="month">
        <button type="button" class="x" data-act="month" data-step="-1" aria-label="Previous month" ${month <= firstMonth ? 'disabled' : ''}>‹</button>
        <span><b>${monthName}</b><small>${past.filter((x) => x.pages).length} of ${plural(past.length, 'day')} · ${plural(monthPages, 'page')}</small></span>
        <button type="button" class="x" data-act="month" data-step="1" aria-label="Next month" ${month >= t.slice(0, 7) ? 'disabled' : ''}>›</button></div>
      <div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x) => `<span>${x}</span>`).join('')}${'<span></span>'.repeat(L.weekdayIndex(md[0].date))}${md.map((x) =>
        `<i class="${x.pages ? 'on' : ''}${x.future ? ' future' : ''}" style="--k: ${(0.35 + (0.65 * x.pages) / mmax).toFixed(2)}" title="${fmt(x.date)}: ${plural(x.pages, 'page')}"></i>`).join('')}</div></section>
    ${books.length ? `<section class="panel lines"><div><span class="label">Estimated finish</span></div>${books.map((b) => { const e = L.estimatedFinish(data, b, t);
      return `<div><span>${esc(b.title)}</span><span>${e ? 'done ~' + fmt(e.date, { day: 'numeric', month: 'short' }) : 'no recent reading'}</span></div>`; }).join('')}</section>` : ''}
    <section class="panel lines">${[['Pages this week', tot.week], ['This month', tot.month], ['This year', tot.year], ['All time', tot.all],
      ['Current streak', plural(L.currentStreak(goal, t).count, 'day')], ['Longest streak', plural(L.longestStreak(goal), 'day')], ['Days read this year', L.daysReadInYear(goal, t)]]
      .map(([l, v]) => `<div><span>${l}</span><span>${typeof v === 'number' ? v.toLocaleString('en-GB') : v}</span></div>`).join('')}</section>
    <h2 class="year">Backup</h2>
    <p class="muted">Your data lives only on this phone. Export it now and then and keep the file somewhere safe.
      <br>Last backup ${lastExport() ? daysAgo(L.diffDays(lastExport(), today())) : 'never'}.</p>
    <div class="row">
      <button type="button" class="quiet" data-act="export">Export</button>
      <label class="btn quiet">Import<input type="file" accept="application/json,.json" data-act="import" hidden></label>
    </div>
    <p class="msg" id="backup-msg" role="alert"></p>`;
}
