import { L, ok, tick, W, D, open, v2, until, click } from './helpers.js';

// --- back-settle: a scroll still settling when Back is tapped never misplaces the list during the slide ---
export default async function () {
  if (!W().document.startViewTransition) { ok('back-settle: no view transitions here, nothing to check', true); return; }
  const today = L.localDate(new Date());
  const books = Array.from({ length: 30 }, (_, i) => ({ id: 'b' + i, title: 'Book ' + i, author: 'A. Writer', totalPages: 300, status: 'finished',
    startedOn: L.addDays(today, -40), finishedOn: L.addDays(today, -i), createdOn: L.addDays(today, -400), note: 'Line\n'.repeat(i === 3 ? 80 : 0) }));
  localStorage.setItem('reading-tracker', JSON.stringify(v2(books, [])));
  await open('#/shelf');
  W().matchMedia = () => ({ matches: false });
  W().scrollTo(0, 500);
  await tick();
  const listY = W().scrollY;
  await click(D().querySelector('a[href="#/book/b3"]'));
  await until(() => W().location.hash === '#/book/b3' && !D().documentElement.classList.contains('push'));
  await tick(100);
  W().scrollTo(0, 200);
  await tick();
  const bookY = W().scrollY;
  ok('back-settle: the book page scrolls', bookY > 100 && listY > 100, bookY + ' / ' + listY);
  const app = D().getElementById('app'), tops = []; let on = true;
  const root = D().documentElement;
  const f = () => { if (root.classList.contains('pop')) tops.push(Math.round(app.getBoundingClientRect().top)); if (on) W().requestAnimationFrame(f); };
  W().requestAnimationFrame(f);
  // a scroll that lands after the route change began (the app's own hashchange listener ran first)
  W().addEventListener('hashchange', () => W().scrollTo(0, 100), { once: true });
  D().querySelector('.back').click();
  await until(() => W().location.hash === '#/shelf' && D().documentElement.classList.contains('pop'));
  await until(() => !D().documentElement.classList.contains('pop'));
  await tick(100);
  on = false;
  const shown = [...new Set(tops)];
  ok('back-settle: every slide frame shows the list at its saved place', shown.every((t) => t === -listY) && shown.includes(-listY), shown.join(',') + ' expected ' + -listY);
  ok('back-settle: after the slide the list is where it was', Math.abs(W().scrollY - listY) < 2 && !app.style.top, W().scrollY + ' vs ' + listY);
}
