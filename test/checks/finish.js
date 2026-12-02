import { ok, W, txt, go, store, $, $$, sh, rc, toast, click, yest, type, openBook, setDay, save, S } from './helpers.js';

export default async function () {
  const { wind, klara } = S;
  // finish via last page: decline, then finish with rating, undo
  const logPage = async (p) => { await openBook('Wind'); await setDay(yest); type('page', p); await save(); };
  await logPage(662);
  ok('recap opens on last page', rc().open && rc().textContent.includes('Finished.'));
  await click('[data-act=recap-cancel]');
  ok('declines the prompt', !rc().open && store().books[0].status === 'reading' && store().entries.some((e) => e.date === yest && e.page === 662));
  await openBook('Wind'); await click('[data-act=sheet-close]');
  await go('#/book/' + wind.id); await click('[data-act=finish]');
  ok('manual finish opens recap with last entry date', rc().open);
  await click('[data-act=recap-next]');
  ok('recap numbers', rc().textContent.includes('262') && rc().textContent.includes('Reading days'), rc().textContent.replace(/\s+/g, ' '));
  await click('[data-act=recap-next]');
  ok('recap date defaults to last entry', $('#recap-date').value === yest);
  ok('recap ends with Done', $('[data-act=recap-done]').textContent === 'Done');
  await click('[data-act=recap-rate][data-n="4"]');
  await click('[data-act=recap-done]');
  ok('finish with rating', store().books[0].status === 'finished' && store().books[0].rating === 4 && store().books[0].finishedOn === yest && !rc().open);
  ok('undo a finish offered', !toast().hidden && toast().textContent.includes('Added to shelf'));
  await click('[data-act=undo]');
  ok('undo a finish', store().books[0].status === 'reading' && store().books[0].finishedOn === null && store().books[0].rating === null);
  await go('#/book/' + wind.id); await click('[data-act=finish]'); await click('[data-act=recap-next]'); await click('[data-act=recap-next]'); await click('[data-act=recap-done]');
  ok('skipping the rating', store().books[0].status === 'finished' && store().books[0].rating === null);

  await go('#/shelf');
  ok('shelf summary', $('.lead b').textContent === '1' && $('.lead').textContent.includes('262 pages') && !$('.lead').textContent.includes('average'));
  await go('#/book/' + wind.id); await click('[data-act=rate][data-n="5"]');
  await go('#/shelf');
  ok('rating from detail shows on shelf', $('.lead').textContent.includes('average ★ 5') && $$('.grid .stars').length === 1);
  await click('nav .fab');
  ok('Log from shelf', sh().open && sh().querySelector('h2').textContent === 'Klara <i>'); await click('[data-act=sheet-close]');
  const readingNow = $$('h2.year').find((h) => h.textContent === 'Currently Reading');
  ok('shelf shows reading now, not counted', !!readingNow && readingNow.nextElementSibling.querySelectorAll('a').length === 1 && $('.lead b').textContent === '1');
  await click(readingNow.nextElementSibling.querySelector('a'));
  ok('reading cover opens book page', W().location.hash === '#/book/' + klara.id && txt().includes('Finish') && !txt().includes('Mark finished'));
  await go('#/shelf');

  await go('#/stats');
  ok('stats: Week by default, next disabled', $('.pseg [aria-pressed=true]').textContent === 'Week' && $('.month b').textContent === 'This week' && $('[data-act=period-step][data-step="1"]').disabled);
  ok('stats renders', $$('.pbars i').length >= 7 && txt().includes('Days read this year') && txt().includes('Estimated finish') && txt().includes('Reading vs listening') && !$('.cal'));
  await go('#/settings');
}
