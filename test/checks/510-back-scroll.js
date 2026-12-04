import { L, ok, tick, W, open, v2, until } from './helpers.js';

// --- back-scroll: the app restores scroll itself, so Back never shows the old page jumping ---
export default async function () {
  const today = L.localDate(new Date());
  const books = Array.from({ length: 30 }, (_, i) => ({ id: 'b' + i, title: 'Book ' + i, author: 'A. Writer', totalPages: 300, status: 'finished',
    startedOn: L.addDays(today, -40), finishedOn: L.addDays(today, -i), createdOn: L.addDays(today, -400) }));
  localStorage.setItem('reading-tracker', JSON.stringify(v2(books, [])));
  await open('#/shelf');
  ok('back-scroll: browser scroll restore is off', W().history.scrollRestoration === 'manual');  W().scrollTo(0, 500);
  await tick();
  const y = W().scrollY;
  ok('back-scroll: the Books list scrolls', y > 100, y);
  W().location.hash = '#/book/b3';
  await until(() => W().location.hash === '#/book/b3' && W().document.querySelector('.back'));
  await tick();
  ok('back-scroll: a book page opens at the top', W().scrollY === 0, W().scrollY);
  W().history.back();
  await until(() => W().location.hash === '#/shelf');
  await until(() => Math.abs(W().scrollY - y) < 2);
  ok('back-scroll: Back returns the list to where it was', Math.abs(W().scrollY - y) < 2, W().scrollY + ' vs ' + y);
  W().location.hash = '#/';
  await until(() => W().location.hash === '#/');
  await tick();
  ok('back-scroll: a tab opens at the top', W().scrollY === 0, W().scrollY);}
