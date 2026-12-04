import { L, ok, tick, $, $$, open, today, v2 } from './helpers.js';

// --- cover-long-title: a long title never makes a cover wider than its slot or grid cell ---
export default async function () {
  const long = 'Nienawiść, pustka i nadzieja - psychoterapia skoncentrowana na przeniesieniu w leczeniu zaburzeń osobowości';
  const ym = today.slice(0, 7);
  const d = v2([{ id: 'lg', title: long, totalPages: 300, createdOn: L.addDays(today, -40), status: 'finished', startedOn: L.addDays(today, -30), finishedOn: today }], []);
  d.settings.bookGoals = { month: null, year: 2, months: { [ym]: 4 } };
  localStorage.setItem('reading-tracker', JSON.stringify(d));
  const fits = () => $$('.slots .slot.full').every((li) => { const c = li.querySelector('.cover'); return c && c.getBoundingClientRect().width <= li.getBoundingClientRect().width + 0.5; });
  const sameHeight = () => { const full = $('.slots .slot.full .cover'), blank = $('.slots .slot.blank'); return full && blank && Math.abs(full.getBoundingClientRect().height - blank.getBoundingClientRect().height) < 6; };
  await open('#/goals'); await tick(200);
  ok('cover width: a long title stays inside its slot on the Goals card', fits() && sameHeight(), $('.slots .slot.full .cover')?.getBoundingClientRect().width + ' vs ' + $('.slots .slot.full')?.getBoundingClientRect().width);
  await open('#/month/' + ym); await tick(200);
  ok('cover width: a long title stays inside its slot on the month page', fits() && sameHeight());
}
