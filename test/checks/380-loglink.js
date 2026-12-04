import { L, ok, tick, D, W, open, $, sh, click, today, yest, v2, openBook, txt } from './helpers.js';

// --- log-title-link: the log window header opens the book page ---
export default async function () {
  localStorage.setItem('reading-tracker', JSON.stringify(v2([{ id: 'lk', title: 'Linked book', totalPages: 300, createdOn: L.addDays(today, -20) }], [{ bookId: 'lk', date: yest, page: 80 }])));
  await open('#/');
  await openBook('Linked book');
  const a = sh().querySelector('header a.who-link');
  ok('log link: the header cover and title are one link to the book page', !!a && a.getAttribute('href') === '#/book/lk' && !!a.querySelector('.cover') && a.querySelector('#log-title')?.textContent === 'Linked book', a?.outerHTML.slice(0, 80));
  ok('log link: the close button stays outside the link', !!sh().querySelector('header > [data-act=sheet-close]'));
  await click('#log header a.who-link'); await tick(300);
  ok('log link: tapping it closes the log window and opens the book page', !sh().open && W().location.hash === '#/book/lk' && txt().includes('Linked book') && !!$('.back'), W().location.hash);
  await click('.back'); await tick(300);
  ok('log link: Back returns to Today', W().location.hash === '#/' || W().location.hash === '', W().location.hash);
}
