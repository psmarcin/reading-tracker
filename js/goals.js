import * as L from './logic.js';
import { data } from './store.js';
import { today, html, fmt, plural, cover, render } from './ui.js';
import { slots, monthName } from './goalpages.js';

// goals-tab: the Goals tab. One home for the daily goal, the month and year book goals and the finish-by deadlines.

function dailyCard(t) {
  const goal = L.dayProgress(data), p = goal[t] || 0, g = L.goalOn(data.settings, t), s = L.currentStreak(goal, t), n = L.streakNeed(goal, s, g, t);
  const left = n.state === 'met' ? html`<span class="ok">✓ Today's goal is done</span>` : plural(n.pages, 'page') + ' or ' + n.minutes + ' min to go';
  return html`<section class="panel gcard" aria-label="Daily goal"><div class="ghd"><h2 class="label">Daily goal</h2><a class="edit" href="#/settings" aria-label="Edit daily goal">Edit ›</a></div>
    <p class="bigfig"><b class="num">${g.pages}</b> <span>pages or ${g.minutes} min a day</span></p>
    <div class="meter" role="img" aria-label="${Math.round(p * 100)}% of today's goal"><i style="width: ${Math.min(100, p * 100)}%"></i></div>
    <p class="gline">${Math.round(p * 100)}% today · ${left}</p>
    <div class="chips"><div><b class="num">${s.count}</b><span>day streak</span></div><div><b class="num">${L.longestStreak(goal)}</b><span>best streak</span></div></div></section>`;
}

function monthCard(t) {
  const ym = t.slice(0, 7), ms = L.monthSlots(data, ym, t), name = monthName(ym), suggest = L.lastMonthGoal(data.settings, ym), bonus = ms.bonus.length;
  const line = ms.left === 0 ? html`<span class="ok">✓ Goal met${bonus ? ', plus ' + bonus + ' bonus' : ''}</span>` : ms.left + ' more to go · ' + plural(ms.daysLeft, 'day') + ' left';
  return html`<a class="panel gcard" href="#/month/${ym}"><div class="ghd"><h2 class="label">${name}</h2>
      ${ms.goal ? html`<span class="fig"><b class="num">${ms.books.length}</b> / ${ms.goal} ›</span>` : html`<span class="fig">Set goal ›</span>`}</div>
    ${ms.goal ? html`${slots(ms, false)}<p class="gline">${line}</p>`
      : html`<p class="gline">No goal set for ${name}${suggest ? '. Last goal was ' + suggest + '.' : '.'}</p>`}</a>`;
}

function yearCard(t) {
  const y = t.slice(0, 4), goal = L.bookGoalsOf(data.settings).year, books = L.finishedIn(data, y).reverse(), n = books.length;
  const line = !goal ? (n ? plural(n, 'book') + ' finished' : 'Nothing finished yet') : n > goal ? html`<span class="ok">${n - goal} above goal.</span> Nicely done.` : n === goal ? html`<span class="ok">✓ Goal reached.</span>` : (goal - n) + ' to go';
  return html`<a class="panel gcard" href="#/year/${y}"><div class="ghd"><h2 class="label">${y}</h2>
      <span class="fig">${goal ? html`<b class="num">${n}</b> / ${goal}` : plural(n, 'book')} ›</span></div>
    ${n ? html`<div class="strip" aria-hidden="true">${books.slice(0, 6).map((b) => cover(b, 'strip'))}${n > 6 && html`<span class="more">+${n - 6}</span>`}</div>` : ''}
    <p class="gline">${line}</p></a>`;
}

function deadlines(t) {
  const list = L.deadlines(data, t);
  return list.length ? html`<section class="panel gcard" aria-label="Deadlines"><h2 class="label">Deadlines</h2>${list.map(({ book: b, pace: p }) => {
    const unit = b.format === 'audio' ? ' min' : p?.need === 1 ? ' page' : ' pages';
    return html`<a class="dl" href="#/book/${b.id}">${cover(b, 'm')}<span class="info"><b class="title">${b.title}</b>
      <span class="by">by ${fmt(b.target, { day: 'numeric', month: 'short' })}${p?.done && html` · <span class="ok">Done for today <span aria-hidden="true">✓</span></span>`}</span>
      ${p && !p.done && (p.passed ? html`<span class="need passed">Target passed</span>` : html`<span class="need">${p.need}${unit} a day</span>`)}</span><span class="chev" aria-hidden="true">›</span></a>`;
  })}</section>` : '';
}

export function goals() {
  const t = today(), sum = L.yearSummary(data, t.slice(0, 4));
  return html`<div class="ghead"><h1>Goals</h1><button type="button" class="gear" data-act="open-settings" aria-label="Settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg></button></div>
    ${dailyCard(t)}${monthCard(t)}${yearCard(t)}${deadlines(t)}
    <p class="center yline"><b class="num">${sum.count}</b> ${sum.count === 1 ? 'book' : 'books'} this year${sum.rating ? html` · average rating <b class="num">${sum.rating}</b> ★` : ''}</p>`;
}

export const actions = { 'open-settings'() { location.hash = '#/settings'; } };
