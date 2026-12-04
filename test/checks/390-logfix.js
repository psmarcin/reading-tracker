import { L, ok, tick, W, open, sh, today, yest, v2, openBook } from './helpers.js';

// --- log-window-fixes: one tap on − or + is one step on touch; a cleared Minutes field stays empty ---
export default async function () {
  localStorage.setItem('reading-tracker', JSON.stringify(v2([{ id: 'st', title: 'Step book', totalPages: 300, createdOn: L.addDays(today, -20) }], [{ bookId: 'st', date: yest, page: 100 }])));
  await open('#/');
  await openBook('Step book');
  const page = () => Number(sh().querySelector('form').elements.page.value || sh().querySelector('form').elements.page.placeholder);
  const btn = (d) => sh().querySelector('[data-act=nudge][data-d="' + d + '"]');
  const fire = (el, type) => el.dispatchEvent(new (W().PointerEvent)(type, { bubbles: type !== 'pointerleave', pointerId: 7, pointerType: 'touch' }));
  const tap = async (el) => { fire(el, 'pointerdown'); fire(el, 'pointerup'); fire(el, 'pointerout'); fire(el, 'pointerleave'); el.click(); await tick(); };
  const start = page();
  await tap(btn(1));
  ok('step touch: a touch tap on + adds exactly one page', page() === start + 1, start + ' -> ' + page());
  await tap(btn(1)); await tap(btn(-1));
  ok('step touch: + + − with touch taps is +1 overall', page() === start + 1, String(page()));
  const b = btn(1); fire(b, 'pointerdown'); fire(b, 'pointerleave'); fire(b, 'pointerup'); await tick();
  const afterSlide = page(); b.click(); await tick();
  ok('step touch: after a press slid off, a keyboard click still steps once', page() === afterSlide + 1, afterSlide + ' -> ' + page());
  // a cleared Minutes field is not refilled by the estimate
  const mf = () => sh().querySelector('form').elements.minutes;
  const typeMin = async (v) => { mf().value = v; mf().dispatchEvent(new (W().Event)('input', { bubbles: true })); await tick(); };
  await typeMin('33'); await typeMin('3'); await typeMin('');
  ok('minutes: deleting to empty leaves the field empty', mf().value === '', JSON.stringify(mf().value));
  await tap(btn(1));
  ok('minutes: a step after clearing does not bring the estimate back', mf().value === '', JSON.stringify(mf().value));
}
