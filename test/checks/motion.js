import { L, ok, tick, D, W, open, txt, go, $, sh, click, today, yest, v2 } from './helpers.js';

export default async function () {
// --- screen slide: only push and pop use a view transition; run alone with ?motion and motion allowed (see test/run.mjs) ---
  const seedV = () => { const d = v2([{ id: 'N', title: 'Slide book', author: 'A', totalPages: 300, createdOn: L.addDays(today, -9) }], [{ bookId: 'N', date: yest, page: 60 }]); localStorage.setItem('reading-tracker', JSON.stringify(d)); return open('#/'); };
  const spy = () => { const n = { calls: 0, classes: [] }, orig = D().startViewTransition; D().startViewTransition = function (cb) { n.calls++; n.classes.push(D().documentElement.className); return orig.call(this, cb); }; return n; };
  const settle = () => tick(700);
  await seedV();
  const supported = !!D().startViewTransition, n = spy();
  ok('slide: view transitions are available in this browser', supported);
  await go('#/shelf'); await settle(); await go('#/calendar'); await settle(); await go('#/');
  ok('slide: tab switches render at once, no transition', n.calls === 0 && !!$('.dots7'), String(n.calls));
  await go('#/book/N'); await settle();
  ok('slide: opening a book uses one push transition and ends on the book page', n.calls === 1 && n.classes[0].includes('push') && txt().includes('Slide book') && !!$('.back'), n.calls + ' ' + n.classes);
  ok('slide: the push class is gone afterwards', !D().documentElement.classList.contains('push'));
  await click('.back'); await settle();
  ok('slide: Back uses a pop transition and ends on Home', n.calls === 2 && n.classes[1].includes('pop') && !!$('.dots7'), n.calls + ' ' + n.classes);
  await go('#/book/N'); await settle(); const before = n.calls;
  W().history.back(); await settle();
  ok('slide: going back with no tap (system back swipe) returns without a second slide', n.calls === before && !!$('.dots7') && !D().documentElement.classList.contains('pop'), (n.calls - before) + ' ' + D().documentElement.className);
  await go('#/calendar'); await settle();
  ok('slide: the Calendar is a tab, no transition', n.calls === before && txt().includes('Calendar'));
  ok('slide: nav and update bar have their own transition names', W().getComputedStyle($('nav')).viewTransitionName === 'nav' && W().getComputedStyle($('#update')).viewTransitionName === 'update');
  await go('#/'); await settle();
  await click('nav .fab'); const calls = n.calls;
  await go('#/book/N'); await tick(200);
  ok('slide: no transition while a dialog is open, the dialog closes and the page is there at once', n.calls === calls && !sh().open && txt().includes('Slide book'));

  // back-flash: the page keeps its scroll during a slide (iPhone shifts the old snapshot otherwise); the list's place comes back after it
  const many = Array.from({ length: 30 }, (_, i) => ({ id: 'm' + i, title: 'Shelf book ' + i, author: 'A', totalPages: 300, status: 'finished', startedOn: L.addDays(today, -40), finishedOn: L.addDays(today, -i), createdOn: L.addDays(today, -400) }));
  localStorage.setItem('reading-tracker', JSON.stringify(v2(many, []))); await open('#/shelf');
  W().scrollTo(0, 400); await tick(); const listY = W().scrollY;
  await go('#/book/m5'); await settle();
  const ys = []; let on = true; const f = () => { ys.push(W().scrollY); if (on) W().requestAnimationFrame(f); }; W().requestAnimationFrame(f);
  await click('.back'); await tick(150); const mid = W().scrollY; await settle(); on = false;
  ok('slide: no scroll change while the Back slide runs', mid === 0 && ys.slice(0, 3).every((y) => y === 0), ys.join(','));
  ok('slide: after the Back slide the list is where it was and not offset', Math.abs(W().scrollY - listY) < 2 && !$('#app').style.top, W().scrollY + ' vs ' + listY);
}
