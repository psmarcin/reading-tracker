import * as L from './logic.js';
import { data, save } from './store.js';
import { today, html, fmt, plural, cover, starDisplay, setMsg, render, view } from './ui.js';

// goals-tab: the month page (#/month/YYYY-MM) and the year page (#/year/YYYY), plus the pieces the Goals tab shares with them.

const YM = /^\d{4}-(0[1-9]|1[0-2])$/;
// "November", with the year when it is not this year
export const monthName = (ym) => fmt(ym + '-01', ym.slice(0, 4) === today().slice(0, 4) ? { month: 'long' } : { month: 'long', year: 'numeric' });

// one tile per goal book (a finished book or an empty numbered slot), then the bonus books past the goal.
// link: tiles open the book page (month page); without it they are plain (inside the Goals card, which is itself a link)
export function slots(ms, link) {
  const tile = (b, i, bonus) => {
    const body = html`<span class="cw">${cover(b, 'slot')}<span class="no" aria-hidden="true">${bonus ? '+' : i + 1}</span>${bonus && html`<span class="bonus">Bonus</span>`}</span><small>${b.title}</small>`;
    return html`<li class="slot full${bonus ? ' extra' : ''}">${link ? html`<a href="#/book/${b.id}">${body}</a>` : html`<span class="tile">${body}</span>`}</li>`;
  };
  return html`<ol class="slots">${ms.slots.map((b, i) => (b ? tile(b, i, false) : html`<li class="slot blank"><span class="sr">Empty slot </span>${i + 1}</li>`))}${ms.bonus.map((b, i) => tile(b, ms.slots.length + i, true))}</ol>`;
}

const goalForm = (act, ym, value, label, cancel) => html`<form class="gform" data-act="${act}" data-ym="${ym}" novalidate>
    <label for="gf-${act}">${label}</label>
    <div class="grow"><input id="gf-${act}" name="goal" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="Off" value="${value}"><button type="submit">Save</button>${cancel && html`<button type="button" class="quiet" data-act="goal-cancel">Cancel</button>`}</div>
    <p class="msg" role="alert"></p></form>`;

// reading figures of a month or year (kind 'month' or 'year', date inside it) and the reading-vs-listening bar
const statsPanel = (kind, date, title) => {
  const s = L.periodStats(data, kind, date), sh = s.pageDays + s.audioDays;
  return html`<section class="panel statpanel"><h2 class="label caps">${title}</h2>
    <div class="pfig">${[[s.pages, 'pages read'], [s.mins, 'min read'], [s.audio, 'min listened']].map(([n, l]) => html`<div><b class="num">${n.toLocaleString('en-GB')}</b><span class="label">${l}</span></div>`)}</div>
    <span class="label">Reading vs listening</span>
    <div class="split" role="img" aria-label="Reading on ${plural(s.pageDays, 'day')}, listening on ${plural(s.audioDays, 'day')}">${sh ? html`<i class="r" style="flex: ${s.pageDays}"></i><i class="a" style="flex: ${s.audioDays}"></i>` : ''}</div>
    <div class="splitkey"><div class="r"><b>Reading</b><span>${plural(s.pages, 'page')} · ${plural(s.pageDays, 'day')}</span></div>
      <div class="a"><b>Listening</b><span>${s.audio} min · ${plural(s.audioDays, 'day')}</span></div></div></section>`;
};

const pastRow = (p) => html`<button type="button" class="prow" data-act="month-go" data-ym="${p.ym}"><b>${monthName(p.ym)}</b>
        <span class="res">${p.goal ? html`<span class="num">${p.done} / ${p.goal}</span>${p.done >= p.goal && html` <span class="ok" aria-hidden="true">✓</span><span class="sr"> goal met</span>`}${p.bonus ? html` <small>+${p.bonus} bonus</small>` : ''}` : html`<span class="num">${p.done}</span> <small>no goal</small>`}</span></button>`;

export function monthPage(arg) {
  const t = today(), cur = t.slice(0, 7), ym = YM.test(arg) ? arg : cur;
  const ms = L.monthSlots(data, ym, t), name = monthName(ym), past = L.pastMonths(data, t), first = past.at(-1)?.ym ?? cur;
  const over = ym < cur, bonus = ms.bonus.length, n = ms.books.length;
  const status = !ms.goal ? (over ? 'No goal was set for ' + name : 'No goal set for ' + name)
    : ms.left === 0 ? html`<span class="ok">✓ Goal met${bonus ? ', plus ' + bonus + ' bonus' : ''}</span>`
    : over ? plural(ms.left, 'book') + ' short of the goal'
    : ms.left + ' to go' + (ms.daysLeft ? ' in ' + plural(ms.daysLeft, 'day') : '');
  const suggest = L.lastMonthGoal(data.settings, ym);
  const showForm = view.goalEdit === 'month' || (!ms.goal && !over);
  const earlier = past.filter((p) => p.ym < ym);
  return html`<button type="button" class="back" data-act="goals-back">‹ Back</button>
    <h1>Monthly goal</h1>
    <div class="panel mstep"><button type="button" class="x" data-act="month-step" data-ym="${ym}" data-step="-1" aria-label="Previous month" ${ym <= first ? 'disabled' : ''}>‹</button>
      <b>${name}</b>
      <button type="button" class="x" data-act="month-step" data-ym="${ym}" data-step="1" aria-label="Next month" ${ym >= cur ? 'disabled' : ''}>›</button></div>
    <p class="label">Books finished in ${name}</p>
    <p class="bigfig"><b class="num">${n}</b>${ms.goal && html` <span>of ${ms.goal}</span>`}</p>
    <p class="gline">${status}</p>
    ${ms.goal || bonus ? slots(ms, true) : ''}
    ${!ms.goal && n ? html`<ol class="slots plainlist">${ms.books.map((b) => html`<li class="slot full"><a href="#/book/${b.id}">${cover(b, 'slot')}<small>${b.title}</small></a></li>`)}</ol>` : ''}
    ${showForm ? goalForm('month-goal', ym, ms.goal ?? suggest ?? '', ms.goal ? 'Books to finish in ' + name : 'Set a goal for ' + name + (suggest ? ' (last goal was ' + suggest + ')' : ''), !!view.goalEdit)
      : html`<button type="button" class="quiet wide" data-act="goal-edit" data-which="month">Edit goal</button>`}
    ${statsPanel('month', ym + '-01', 'Reading in ' + name)}
    ${earlier.length ? html`<h2 class="label caps">Past months</h2><div class="panel list">${earlier.slice(0, L.PAST_SHOWN).map(pastRow)}</div>
      ${earlier.length > L.PAST_SHOWN ? html`<details class="panel list pastmore"><summary>Earlier months (${earlier.length - L.PAST_SHOWN})</summary>${earlier.slice(L.PAST_SHOWN).map(pastRow)}</details>` : ''}` : ''}`;
}

export function yearPage(arg) {
  const t = today(), cy = t.slice(0, 4), y = /^\d{4}$/.test(arg) ? arg : cy;
  const goal = y === cy ? L.bookGoalsOf(data.settings).year : null, grid = L.yearGrid(data, y), n = grid.reduce((s, m) => s + m.books.length, 0);
  const first = L.firstYear(data) ?? cy;
  const status = !goal ? '' : n > goal ? html`<span class="ok">+${n - goal} over your goal</span>` : n === goal ? html`<span class="ok">✓ Goal reached</span>` : (goal - n) + ' to go';
  return html`<button type="button" class="back" data-act="goals-back">‹ Back</button>
    <h1>Yearly goal</h1>
    <div class="panel mstep"><button type="button" class="x" data-act="year-step" data-y="${y}" data-step="-1" aria-label="Previous year" ${y <= first ? 'disabled' : ''}>‹</button>
      <b>${y}</b>
      <button type="button" class="x" data-act="year-step" data-y="${y}" data-step="1" aria-label="Next year" ${y >= cy ? 'disabled' : ''}>›</button></div>
    <section class="panel yfig"><p class="label">Books finished</p>
      <p class="bigfig"><b class="num">${n}</b>${goal && html` <span>of ${goal}</span>`}</p>
      ${goal && html`<div class="meter" role="img" aria-label="${Math.min(100, Math.round(100 * n / goal))}% of the goal"><i style="width: ${Math.min(100, 100 * n / goal)}%"></i></div>`}
      <p class="gline">${status}</p>
      ${y !== cy ? '' : view.goalEdit === 'year' ? goalForm('year-goal', y, goal ?? '', 'Books to finish in ' + y, true)
        : html`<button type="button" class="quiet wide" data-act="goal-edit" data-which="year">${goal ? 'Edit goal' : 'Set goal'}</button>`}</section>
    ${statsPanel('year', y + '-01-01', 'Reading in ' + y)}
    ${grid.length ? grid.map((m) => html`<section class="ymonth"><h2 class="label caps">${fmt(m.ym + '-01', { month: 'long' })}<span>${m.books.length}</span></h2>
      <div class="ygrid">${m.books.map((b) => html`<a href="#/book/${b.id}">${cover(b)}<span class="sr">${b.title}</span>${starDisplay(b.rating)}</a>`)}</div></section>`)
      : html`<p class="empty">Nothing finished in ${y} yet.</p>`}`;
}

// ponytail: replace, not push, so Back leaves the month pages in one step. The address is absolute so a click dispatched from another frame still resolves against this page.
const openMonth = (ym) => location.replace(location.href.split('#')[0] + '#/month/' + ym);

// ponytail: same replace as the month stepper; the goal itself stays current-year only
const openYear = (y) => location.replace(location.href.split('#')[0] + '#/year/' + y);

export const actions = {
  'year-step'(el) { openYear(String(Number(el.dataset.y) + (Number(el.dataset.step) < 0 ? -1 : 1))); },
  'goal-edit'(el) { view.goalEdit = el.dataset.which === 'year' ? 'year' : 'month'; render(); },
  'goal-cancel'() { view.goalEdit = null; render(); },
  'month-step'(el) { openMonth(L.addMonths(el.dataset.ym, Number(el.dataset.step) < 0 ? -1 : 1)); },
  'month-go'(el) { openMonth(el.dataset.ym); },
};

export const submits = {
  'month-goal'(form) {
    const ym = form.dataset.ym, raw = form.elements.goal.value;
    if (!YM.test(ym)) return;
    const err = L.validateMonthGoal(raw, ym, today());
    if (err) { setMsg(form, err); return; }
    data.settings = L.setMonthGoal(data.settings, ym, raw.trim() === '' ? null : Number(raw), today());
    save();
    view.goalEdit = null;
    render();
  },
  'year-goal'(form) {
    const raw = form.elements.goal.value, err = L.validateGoalCount(raw);
    if (err) { setMsg(form, err); return; }
    data.settings = L.setYearGoal(data.settings, raw.trim() === '' ? null : Number(raw));
    save();
    view.goalEdit = null;
    render();
  },
};
