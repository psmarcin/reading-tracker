import * as L from './logic.js';
import { data } from './store.js';
import { today, html, fmt, plural, cover, render } from './ui.js';

let view = { kind: 'week', date: null }; // period shown on Stats; date null = today; reset when leaving Stats
export const resetStats = () => { view = { kind: 'week', date: null }; };
// keep the reader's place: the period of the same time, or of today when that is still ahead
export const setPeriodKind = (kind) => { const t = today(), to = L.periodRange(view.kind, view.date ?? t).to; view = { kind, date: to < t ? to : t }; };
export const openDay = (date) => { if (date <= today()) view = { kind: 'day', date }; };
export const stepPeriod = (n) => { const from = L.shiftPeriod(view.kind, L.periodRange(view.kind, view.date ?? today()).from, n); if (from <= today()) view = { ...view, date: from }; };

const dm = { day: 'numeric', month: 'short' };
const range = (r) => (r.from === r.to ? fmt(r.from, dm) : fmt(r.from, dm) + ' – ' + fmt(r.to, dm));
const KINDS = [['day', 'Day'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year']];

function heading(kind, r, t) {
  const cur = r.from <= t && t <= r.to, lastWeek = r.to === L.addDays(L.weekStart(t), -1);
  if (kind === 'day') return [cur ? 'Today' : r.from === L.addDays(t, -1) ? 'Yesterday' : fmt(r.from, { weekday: 'long' }), fmt(r.from)];
  if (kind === 'week') return [cur ? 'This week' : lastWeek ? 'Last week' : range(r), cur || lastWeek ? range(r) : r.to.slice(0, 4)];
  if (kind === 'month') return [fmt(r.from, { month: 'long' }), r.from.slice(0, 4)];
  return [r.from.slice(0, 4), cur ? 'so far' : ''];
}

// bars of one series; bar heights share the series' own maximum
const bars = (series, key, kind, t, label) => {
  const max = Math.max(1, ...series.map((b) => b[key])), total = series.reduce((n, b) => n + b[key], 0);
  const name = (b) => (kind === 'year' ? fmt(b.from, { month: 'long' }) : fmt(b.from, { weekday: 'short', day: 'numeric', month: 'short' }));
  const tag = (b, i) => (kind === 'week' ? 'MTWTFSS'[i] : kind === 'year' ? 'JFMAMJJASOND'[i] : i % 7 === 0 ? Number(b.from.slice(8)) : '');
  return html`<div class="pchart ${key}"><span class="label">${label}</span>
    <div class="pbars" style="--n: ${series.length}" role="img" aria-label="${label} per ${kind === 'year' ? 'month' : 'day'}, ${total} in all">${series.map((b) =>
      html`<i class="${b.from <= t && t <= b.to ? 'now' : ''}${b.future ? ' future' : ''}" style="height: ${Math.max(2, (b[key] / max) * 100)}%" title="${name(b)}: ${b[key]}"></i>`)}</div>
    <div class="paxis" style="--n: ${series.length}" aria-hidden="true">${series.map((b, i) => html`<span>${tag(b, i)}</span>`)}</div></div>`;
};

// the month as Monday-first weeks; days up to today are buttons that open Day view, later days are plain
const STATE = { met: 'goal met', some: 'some reading', none: 'no reading', future: '' };
const calendar = (goal, month, t) => html`<section class="panel mcal"><div class="mcalhead" aria-hidden="true">${'MTWTFSS'.split('').map((c) => html`<span>${c}</span>`)}</div>
  <div class="mcalgrid">${L.calendarWeeks(goal, month, t).flat().map((c) => {
    if (!c) return html`<span></span>`;
    const label = fmt(c.date, { day: 'numeric', month: 'long' }) + (STATE[c.state] ? ', ' + STATE[c.state] : '') + (c.today ? ', today' : ''), n = Number(c.date.slice(8)), cls = `mday ${c.state}${c.today ? ' today' : ''}`;
    return c.state === 'future' ? html`<span class="${cls}" aria-label="${label}"><b class="num">${n}</b></span>`
      : html`<button type="button" class="${cls}" data-act="cal-day" data-date="${c.date}" aria-label="${label}"><b class="num">${n}</b></button>`; })}</div></section>`;

const list = (title, rows) => (rows.length ? html`<section class="panel lines"><div><span class="label">${title}</span></div>${rows.map((r) => html`<div><span>${r.name}</span><span>${r.count}</span></div>`)}</section>` : '');

export function stats() {
  const t = today(), days = L.pagesByDay(data), goal = L.dayProgress(data), tot = L.totals(days, t);
  const { kind } = view, r = L.periodRange(kind, view.date ?? t), s = L.periodStats(data, kind, r.from, t), series = L.periodSeries(data, kind, r.from, t);
  const first = data.entries.reduce((m, e) => (e.date < m ? e.date : m), t), [title, sub] = heading(kind, r, t);
  const books = L.readingBooks(data), sh = s.pageDays + s.audioDays;
  const cal = kind === 'month' ? calendar(goal, r.from.slice(0, 7), t) : '';
  const entries = L.dayEntries(data, r.from).map((e) => { const a = e.book.format === 'audio';
    return html`<div><span>${e.book.title}</span><span>${a ? (e.minutes ?? e.read) + ' min listened' : plural(e.read, 'page') + (e.minutes ? ' · ' + e.minutes + ' min' : '')}</span></div>`; });
  const chart = kind === 'day'
    ? html`<section class="panel lines" id="dayentries">${entries.length ? entries : html`<div><span class="label">Nothing logged this day</span></div>`}</section>`
    : html`<section class="panel">${bars(series, 'pages', kind, t, 'Pages')}${s.audio ? bars(series, 'audio', kind, t, 'Minutes listened') : ''}</section>`;
  return html`<h1>Stats</h1>
    <a class="panel logrow" href="#/log"><span>Reading log</span><span aria-hidden="true">›</span></a>
    <div class="seg pseg" role="group" aria-label="Period">${KINDS.map(([k, l]) => html`<button type="button" class="quiet" data-act="period" data-kind="${k}" aria-pressed="${k === kind}">${l}</button>`)}</div>
    <section class="panel"><div class="month">
        <button type="button" class="x" data-act="period-step" data-step="-1" aria-label="Previous ${kind}" ${r.from <= first ? 'disabled' : ''}>‹</button>
        <span><b>${title}</b><small>${sub}</small></span>
        <button type="button" class="x" data-act="period-step" data-step="1" aria-label="Next ${kind}" ${r.to >= t ? 'disabled' : ''}>›</button></div>
      <div class="pfig">${[[s.pages.toLocaleString('en-GB'), 'pages read'], [s.audio.toLocaleString('en-GB'), 'min listened'], [s.spent.toLocaleString('en-GB'), 'min spent'], [s.goalDays + ' of ' + s.days, 'days goal met']]
        .map(([n, l]) => html`<div><b class="num">${n}</b><span class="label">${l}</span></div>`)}</div></section>
    ${cal}${chart}
    <section class="panel"><span class="label">Reading vs listening</span>
      <div class="split" role="img" aria-label="Reading on ${plural(s.pageDays, 'day')}, listening on ${plural(s.audioDays, 'day')}">${sh ? html`<i class="r" style="flex: ${s.pageDays}"></i><i class="a" style="flex: ${s.audioDays}"></i>` : ''}</div>
      <div class="splitkey"><div class="r"><b>Reading</b><span>${plural(s.pages, 'page')} · ${s.pageDays} of ${plural(s.days, 'day')}</span></div>
        <div class="a"><b>Listening</b><span>${s.audio} min · ${s.audioDays} of ${plural(s.days, 'day')}</span></div></div></section>
    <section class="panel statfin"><div class="row" style="justify-content: space-between"><span class="label">Books finished</span><b class="num">${s.finished.length}</b></div>
      ${s.finished.length ? html`<div class="covers">${s.finished.map((b) => html`<a href="#/book/${b.id}" aria-label="${b.title}">${cover(b)}</a>`)}</div>` : html`<p class="muted">None in this period.</p>`}</section>
    ${kind === 'month' || kind === 'year' ? [list('Top genres', s.genres), list('Top authors', s.authors)] : ''}
    ${books.length ? html`<section class="panel lines"><div><span class="label">Estimated finish</span></div>${books.map((b) => { const e = L.estimatedFinish(data, b, t);
      return html`<div><span>${b.title}</span><span>${e ? 'done ~' + fmt(e.date, { day: 'numeric', month: 'short' }) : 'no recent reading'}</span></div>`; })}</section>` : ''}
    <section class="panel lines">${[['Pages this week', tot.week], ['This month', tot.month], ['This year', tot.year], ['All time', tot.all],
      ['Current streak', plural(L.currentStreak(goal, t).count, 'day')], ['Longest streak', plural(L.longestStreak(goal), 'day')], ['Days read this year', L.daysReadInYear(goal, t)]]
      .map(([l, v]) => html`<div><span>${l}</span><span>${typeof v === 'number' ? v.toLocaleString('en-GB') : v}</span></div>`)}</section>`;
}

export const actions = {
  period(el) { setPeriodKind(el.dataset.kind); render(); },
  'cal-day'(el) { openDay(el.dataset.date); render(); },
  'period-step'(el) { stepPeriod(Number(el.dataset.step)); render(); },
};
