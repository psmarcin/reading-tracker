import { L, ok, tick, D, open, click, today, yest, v2, type, setDay, save } from './helpers.js';

export default async function () {
  // --- streak celebration: a full-screen card when a save first meets today's goal ---
  const run = (n) => v2([{ id: 'c', title: 'Cele', totalPages: 900, createdOn: L.addDays(today, -20) }],
    Array.from({ length: n }, (_, i) => ({ bookId: 'c', date: L.addDays(today, i - n), page: 10 * (i + 1) })));
  const card = () => D().getElementById('milestone');
  const logFor = async (day, page) => { await click('nav .fab'); await setDay(day); type('page', page); await save(); };
  localStorage.setItem('reading-tracker', JSON.stringify(run(2))); await open('#/');
  ok('celebration: no card on open', !card().open);
  await logFor(today, 30);
  const t = card().textContent;
  ok('celebration: card after the save that meets the goal', card().open && t.includes('3') && t.includes('days in a row') && t.includes("Today's goal reached") && t.includes('Tap to continue'), t);
  ok('celebration: has a name and a four-dot track', card().getAttribute('aria-label') === 'Streak' && card().querySelectorAll('.track i').length === 4 && card().querySelectorAll('.track i.done').length === 2);
  card().click(); await tick();
  ok('celebration: tap anywhere closes it', !card().open);
  await logFor(today, 40);
  ok('celebration: once a day', !card().open);
  await open('#/');
  ok('celebration: not on reopen', !card().open);

  localStorage.setItem('reading-tracker', JSON.stringify(run(2))); await open('#/');
  await logFor(yest, 35);
  ok('celebration: editing a past day shows no day card', !card().open || !card().textContent.includes("Today's goal"));
  if (card().open) { card().click(); await tick(); }

  localStorage.setItem('reading-tracker', JSON.stringify(v2([{ id: 'c', title: 'Cele', totalPages: 900, createdOn: L.addDays(today, -20) }], []))); await open('#/');
  await logFor(today, 12);
  ok('celebration: first day shows 1 day streak', card().open && card().textContent.includes('day streak') && card().textContent.includes('1'));
  card().click(); await tick();

  localStorage.setItem('reading-tracker', JSON.stringify(run(6))); await open('#/');
  await logFor(today, 70);
  ok('celebration: day seven is one card with the week line', card().open && card().textContent.includes('7') && card().textContent.includes('A whole week of reading.'));
  card().click(); await tick();
}
