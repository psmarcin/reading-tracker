import { L, ok, tick, W, D, open, v2, until, click } from './helpers.js';

// --- back-pin: a scroll change during the Back slide (iPhone restores the page scroll itself) moves neither screen ---
export default async function () {
  if (!W().document.startViewTransition) { ok('back-pin: no view transitions here, nothing to check', true); return; }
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
  ok('back-pin: the list and the book page scroll', bookY > 100 && listY > 100, bookY + ' / ' + listY);
  const app = D().getElementById('app'), doc = W().document, orig = doc.startViewTransition.bind(doc);
  const top = () => Math.round(app.getBoundingClientRect().top);
  let left = null, placed = null;
  // the system's own scroll restore, once as Back starts and once while the slide draws the list
  W().addEventListener('hashchange', () => { W().scrollTo(0, 100); left = top(); }, { once: true });
  doc.startViewTransition = (cb) => orig(() => { cb(); W().scrollTo(0, 100); placed = top(); });
  D().querySelector('.back').click();
  await until(() => W().location.hash === '#/shelf' && placed !== null);
  await until(() => !D().documentElement.classList.contains('pop'));
  await tick(100);
  doc.startViewTransition = orig;
  ok('back-pin: the book page stays where it was as Back starts', left === -bookY, left + ' vs ' + -bookY);
  ok('back-pin: the slide shows the list at its saved place', placed === -listY, placed + ' vs ' + -listY);
  ok('back-pin: after the slide the list is where it was, unpinned', Math.abs(W().scrollY - listY) < 2 && !app.style.top && !app.style.position, W().scrollY + ' vs ' + listY);
}
