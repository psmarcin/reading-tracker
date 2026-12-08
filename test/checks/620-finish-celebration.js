import { L, ok, tick, D, open, store, $, $$, rc, toast, click, today, yest, d2, v2, type, openBook, setDay, save, go, until } from './helpers.js';

// --- finish-celebration: Done on the finish sheet shows one full-screen card with confetti and congratulations ---
export default async function () {
  const seed = (books, entries) => { localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries))); return open('#/'); };
  const mk = (id, title, extra = {}) => ({ id, title, author: 'Au', totalPages: 300, startedOn: L.addDays(yest, -8), createdOn: L.addDays(today, -20), ...extra });
  const card = () => D().getElementById('milestone'), cardText = () => card().textContent.replace(/\s+/g, ' ');
  const yearWord = yest.slice(0, 4) === today.slice(0, 4) ? 'this year' : 'in ' + yest.slice(0, 4);

  // paper book from its page: rating, figures, count, confetti, then the Undo toast is still there
  await seed([mk('c', 'Celebrate Me')], [{ bookId: 'c', date: d2, page: 280 }]);
  await go('#/book/c'); await click('[data-act=finish]');
  $('#recap-date').value = yest; $('#recap-date').dispatchEvent(new Event('change', { bubbles: true }));
  await click('[data-act=recap-rate][data-n="4"]');
  await click('[data-act=recap-done]');
  await until(() => card().open);
  ok('finish card: opens after Done, once the sheet has closed', card().open && !rc().open);
  ok('finish card: Congratulations and the title', cardText().includes('Congratulations!') && cardText().includes('You finished Celebrate Me'), cardText());
  ok('finish card: pages and days from start to finish', cardText().includes('300 pages in 9 days'), cardText());
  ok('finish card: rating stars and the year count', !!card().querySelector('.stars[aria-label="4 stars"]') && cardText().includes('1 book ' + yearWord), cardText());
  ok('finish card: cover and a confetti burst hidden from screen readers', !!card().querySelector('.cover') && card().querySelectorAll('.confetti.burst b').length >= 30 && card().querySelector('.confetti').getAttribute('aria-hidden') === 'true');
  ok('finish card: named for assistive tech', card().getAttribute('aria-label') === 'Book finished');
  await click('[data-act=milestone-close]'); await tick(120);
  ok('finish card: one tap closes it and nothing follows', !card().open);
  ok('finish card: the Added to Books toast with Undo is still there', !toast().hidden && toast().textContent.includes('Added to Books') && !toast().querySelector('button').hidden);

  // Not finished yet: no card
  await seed([mk('n', 'Not Yet')], [{ bookId: 'n', date: d2, page: 200 }]);
  await go('#/book/n'); await click('[data-act=finish]'); await click('[data-act=recap-cancel]'); await tick(150);
  ok('finish card: Not finished yet shows no card', !card().open && store().books[0].status === 'reading');

  // audiobook: time listened
  await seed([mk('a', 'Long Listen', { format: 'audio', totalPages: 464 })], [{ bookId: 'a', date: d2, page: 400 }]);
  await go('#/book/a'); await click('[data-act=finish]'); await click('[data-act=recap-done]');
  await until(() => card().open);
  ok('finish card: an audiobook shows time listened', cardText().includes('7 h 44 min listened in'), cardText());
  await click('[data-act=milestone-close]'); await tick(120);

  // the last page today also meets today's goal: still one card, carrying that line
  await seed([mk('t', 'Today Ends')], [{ bookId: 't', date: yest, page: 280 }]);
  await openBook('Today Ends'); await setDay(today); type('page', 300); await save();
  await click('[data-act=recap-done]');
  await until(() => card().open);
  ok('finish card: today\'s goal reached with the finish is a line on the same card', cardText().includes('Congratulations!') && cardText().includes("Today's goal reached"), cardText());
  await click('[data-act=milestone-close]'); await tick(150);
  ok('finish card: no second card after it', !card().open);
}
