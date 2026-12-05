import { ok, W, txt, go, store, $, $$, sh, rc, toast, click, yest, d2, d3, type, openBook, setDay, save, seed } from './helpers.js';

export default async function () {
  // two books in progress, as a reader who has just started: Wind from page 400 with two logged days, Klara not logged yet
  const wind = { id: 'wind', title: 'Wind', author: 'Patrick Rothfuss', totalPages: 662, startPage: 400, createdOn: d3 };
  const klara = { id: 'klara', title: 'Klara <i>', author: 'Kazuo Ishiguro', totalPages: 303, createdOn: d3 };
  await seed([wind, klara], [{ bookId: 'wind', date: d3, page: 410 }, { bookId: 'wind', date: d2, page: 420 }]);
  // finish via last page: decline, then finish with rating, undo
  const logPage = async (p) => { await openBook('Wind'); await setDay(yest); type('page', p); await save(); };
  await logPage(662);
  ok('finish sheet opens on last page', rc().open && rc().textContent.includes('How was it?') && !rc().textContent.includes('Reading days'));
  await click('[data-act=recap-cancel]');
  ok('declines the prompt', !rc().open && store().books[0].status === 'reading' && store().entries.some((e) => e.date === yest && e.page === 662));
  await openBook('Wind'); await click('[data-act=sheet-close]');
  await go('#/book/' + wind.id); await click('[data-act=finish]');
  ok('manual finish opens the sheet with last entry date', rc().open);
  ok('recap date defaults to last entry', $('#recap-date').value === yest);
  ok('recap ends with Done', $('[data-act=recap-done]').textContent === 'Done');
  await click('[data-act=recap-rate][data-n="4"]');
  await click('[data-act=recap-done]');
  ok('finish with rating', store().books[0].status === 'finished' && store().books[0].rating === 4 && store().books[0].finishedOn === yest && !rc().open);
  ok('undo a finish offered', !toast().hidden && toast().textContent.includes('Added to Books'));
  await click('[data-act=undo]');
  ok('undo a finish', store().books[0].status === 'reading' && store().books[0].finishedOn === null && store().books[0].rating === null);
  await go('#/book/' + wind.id); await click('[data-act=finish]'); await click('[data-act=recap-done]');
  ok('skipping the rating', store().books[0].status === 'finished' && store().books[0].rating === null);

  await go('#/shelf');
  ok('shelf summary', $('.lead b').textContent === '1' && !$('.lead').textContent.includes('pages') && !$('.lead').textContent.includes('average'));
  await go('#/book/' + wind.id); await click('[data-act=rate][data-n="5"]');
  await go('#/shelf');
  ok('rating from detail shows on shelf', $('.lead').textContent.includes('average ★ 5.00') && $$('.grid .stars').length === 1);
  await click('nav .fab');
  ok('Log from shelf', sh().open && sh().querySelector('h2').textContent === 'Klara <i>'); await click('[data-act=sheet-close]');
  const readingNow = $$('h2.year').find((h) => h.textContent === 'Currently Reading');
  ok('shelf shows reading now, not counted', !!readingNow && readingNow.nextElementSibling.querySelectorAll('a').length === 1 && $('.lead b').textContent === '1');
  await click(readingNow.nextElementSibling.querySelector('a'));
  ok('reading cover opens book page', W().location.hash === '#/book/' + klara.id && txt().includes('Finish') && !txt().includes('Mark finished'));
  await go('#/shelf');

  await go('#/calendar');
  ok('calendar: Goal mode on this month, next disabled', $('.calseg [aria-pressed=true]').textContent === 'Goal' && $('[data-act=cal-step][data-step="1"]').disabled);
  ok('calendar renders the grid and the footer', $$('.mday').length >= 28 && txt().includes('best streak') && txt().includes('read in'));
  await go('#/settings');
}
