import { L, ok, tick, D, W, open, go, store, $, $$, sh, rc, click, fill, today, yest, v2, type, openBook, setDay, calc } from './helpers.js';

// --- redesign-polish: log window done line and steppers, Finish by in the add form, finish sheet focus ---
export default async function () {
  const bg = (id, title, extra = {}) => ({ id, title, totalPages: 300, createdOn: L.addDays(today, -40), ...extra });
  const put = (books, entries) => { localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries))); return open('#/'); };
  const ahead = L.addDays(today, 9);
  const short = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const fe = () => sh().querySelector('form').elements;
  const tl = () => sh().querySelector('#todayline');
  const flat = (el) => el.textContent.replace(/\s+/g, ' ').trim();
  const ev = (name, el) => el.dispatchEvent(new (W().PointerEvent)(name, { bubbles: true, pointerId: 1 }));
  const rowStatus = (name) => flat($$('.reading .row').find((c) => c.querySelector('.title').textContent.includes(name)).querySelector('.status'));

  // (a) (b) log window line
  await put([bg('t', 'Targeted', { target: ahead })], [{ bookId: 't', date: yest, page: 120 }]);
  await openBook('Targeted'); await setDay(today);
  const plain = getComputedStyle(tl()).color;
  ok('polish line: below the need it says to stay on track, no check, no done class', flat(tl()) === 'Today 0 / 18 pages to stay on track for ' + short(ahead) && !tl().classList.contains('done') && !tl().querySelector('span'), flat(tl()));
  type('page', 138);
  ok('polish line: reaching the need shows the check and on track', flat(tl()) === 'Today 18 / 18 pages ✓ on track for ' + short(ahead) && tl().classList.contains('done') && tl().querySelector('span').getAttribute('aria-hidden') === 'true', flat(tl()));
  ok('polish line: done uses the ok colour', getComputedStyle(tl()).color !== plain && getComputedStyle(tl().querySelector('b')).color === getComputedStyle(sh()).color, getComputedStyle(tl()).color);
  type('page', 160);
  ok('polish line: more than needed is still done', flat(tl()).startsWith('Today 40 / 18 pages ✓') && tl().classList.contains('done'), flat(tl()));
  type('page', 135);
  ok('polish line: dropping the typed value goes back', flat(tl()) === 'Today 15 / 18 pages to stay on track for ' + short(ahead) && !tl().classList.contains('done') && getComputedStyle(tl()).color === plain, flat(tl()));
  await click('[data-act=sheet-close]');
  await openBook('Targeted');
  ok('log window: opens with focus on the sheet, not a field (no keyboard on iPhone)', sh().open && D().activeElement === sh() && getComputedStyle(sh()).outlineStyle === 'none', D().activeElement?.outerHTML.slice(0, 60));
  await click('[data-act=sheet-close]');

  // met before opening
  await put([bg('t', 'Targeted', { target: ahead })], [{ bookId: 't', date: yest, page: 120 }, { bookId: 't', date: today, page: 140 }]);
  await openBook('Targeted'); await setDay(today);
  ok('polish line: need already met when the window opens', flat(tl()).startsWith('Today 20 / 18 pages ✓ on track for') && tl().classList.contains('done'), flat(tl()));
  await click('[data-act=sheet-close]');

  // (c) audiobook
  await put([bg('u', 'Listen', { format: 'audio', totalPages: 600, target: ahead })], [{ bookId: 'u', date: yest, page: 100 }]);
  await openBook('Listen'); await setDay(today);
  type('h', 2); type('m', 20);
  ok('polish line: audiobook below the need, in minutes', flat(tl()) === 'Today 40 / 50 min to stay on track for ' + short(ahead) && !tl().classList.contains('done'), flat(tl()));
  type('m', 30);
  ok('polish line: audiobook reaching the need', flat(tl()) === 'Today 50 / 50 min ✓ on track for ' + short(ahead) && tl().classList.contains('done'), flat(tl()));
  await click('[data-act=sheet-close]');

  // (g) steppers, paper
  await put([bg('s', 'Step', { totalPages: 50, target: ahead })], [{ bookId: 's', date: yest, page: 40 }]);
  await openBook('Step'); await setDay(today);
  const page = () => fe().page.value, plus = () => sh().querySelector('[data-act=nudge][data-d="1"]'), minus = () => sh().querySelector('[data-act=nudge][data-d="-1"]');
  ok('steppers: two buttons, type=button, named, around the Page field', plus().type === 'button' && minus().type === 'button' && plus().getAttribute('aria-label') === 'One page more' && minus().getAttribute('aria-label') === 'One page less' && !!(minus().compareDocumentPosition(fe().page) & 4) && !!(fe().page.compareDocumentPosition(plus()) & 4));
  ok('steppers: at least 44px and touch-action manipulation', [plus(), minus()].every((b) => b.getBoundingClientRect().width >= 44 && b.getBoundingClientRect().height >= 44 && getComputedStyle(b).touchAction === 'manipulation'), plus().getBoundingClientRect().width + 'x' + plus().getBoundingClientRect().height);
  ok('steppers: the shortcut chips stay', $$('.shorts button').length === 2 && sh().querySelector('.shorts').textContent.includes('+10'));
  await click(plus());
  ok('steppers: + from the prefill gives one more page, the lines follow', page() === '41' && calc().startsWith('+1 page') && flat(tl()).startsWith('Today 1 / 1 page'), page() + ' | ' + calc() + ' | ' + flat(tl()));
  type('page', 43); await click(plus());
  ok('steppers: + from a typed value', page() === '44' && calc().startsWith('+4 pages'), page());
  await click(minus());
  ok('steppers: − from a typed value', page() === '43' && calc().startsWith('+3 pages'), page());
  type('page', 50); await click(plus());
  ok('steppers: + stops at the total pages', page() === '50', page());
  type('page', 40); await click(minus());
  ok('steppers: − stops where the day starts', page() === '40' && calc().startsWith('No change'), page() + ' | ' + calc());
  ok('steppers: Save takes the stepped value', await (async () => { await click(plus()); sh().querySelector('form').requestSubmit(); await tick(); return store().entries.some((e) => e.date === today && e.page === 41); })());
  // pointer press steps once on pointerdown, its click adds nothing; hold repeats, release stops
  await openBook('Step'); await setDay(today);
  type('page', 41);
  ev('pointerdown', plus()); ev('pointerup', plus()); plus().click(); await tick(60);
  ok('steppers: a pointer press steps once, not twice', page() === '42', page());
  await click(plus());
  ok('steppers: a click without a press (keyboard) steps once', page() === '43', page());
  type('page', 41);
  ev('pointerdown', plus()); await tick(250);
  ok('steppers: holding steps once at first, then waits', page() === '42', page());
  await tick(450);
  const held = Number(page());
  ok('steppers: holding repeats', held >= 44, page());
  ev('pointerup', plus()); await tick(50); const stopped = page(); await tick(300);
  ok('steppers: release stops the repeat', page() === stopped, page() + ' vs ' + stopped);
  ev('pointerdown', minus()); await tick(50); ev('pointerleave', minus()); await tick(50); const left = page(); await tick(500);
  ok('steppers: sliding off the button stops the repeat', page() === left, page() + ' vs ' + left);
  await click('[data-act=sheet-close]');

  // steppers, audiobook
  await put([bg('u', 'Listen', { format: 'audio', totalPages: 180 })], [{ bookId: 'u', date: yest, page: 100 }]);
  await openBook('Listen'); await setDay(today);
  const hm = () => fe().h.value + ':' + fe().m.value;
  ok('steppers: audiobook buttons say minute', plus().getAttribute('aria-label') === 'One minute more' && minus().getAttribute('aria-label') === 'One minute less');
  type('h', 1); type('m', 59); await click(plus());
  ok('steppers: 1 h 59 min plus one is 2 h 0 min', hm() === '2:0' && calc().startsWith('+20 min'), hm() + ' | ' + calc());
  await click(minus());
  ok('steppers: 2 h 0 min minus one is 1 h 59 min', hm() === '1:59', hm());
  type('h', 3); type('m', 0); await click(plus());
  ok('steppers: + stops at the length', hm() === '3:0', hm());
  type('h', 1); type('m', 40); await click(minus());
  ok('steppers: − stops where the day starts', hm() === '1:40', hm());
  ok('steppers: the audiobook row fits 390px', D().documentElement.scrollWidth <= 390 && sh().scrollWidth <= sh().clientWidth + 1, D().documentElement.scrollWidth);
  await click('[data-act=sheet-close]');
  await put([bg('s', 'Step', { totalPages: 50 })], [{ bookId: 's', date: yest, page: 40 }]);
  await openBook('Step');
  ok('steppers: the paper row fits 390px', D().documentElement.scrollWidth <= 390 && sh().scrollWidth <= sh().clientWidth + 1);
  await click('[data-act=sheet-close]');

  // (d) Finish by in the add form
  localStorage.clear(); await open('#/add');
  let form = $('form[data-act=add]');
  const t = form.elements.target;
  ok('add form: optional Finish by, a date, min today, after the position and before More options', t && t.type === 'date' && t.min === today && !!(form.elements.startPage.compareDocumentPosition(t) & 4) && !!(t.compareDocumentPosition($('details.more')) & 4) && form.textContent.includes('optional'));
  fill(form, { title: 'Dated', author: 'A', totalPages: '300', target: ahead }); form.requestSubmit(); await tick();
  ok('add form: a date is stored as target and the blob validates', store().books[0].target === ahead && !L.validateBlob(store()), JSON.stringify(store().books));
  ok('add form: Today shows the daily need at once', rowStatus('Dated') === 'Today 0 / 30 pages · by ' + short(ahead), rowStatus('Dated'));
  await go('#/add'); form = $('form[data-act=add]');
  fill(form, { title: 'Plain', author: 'A', totalPages: '300' }); form.requestSubmit(); await tick();
  ok('add form: without a date no target is stored', !('target' in store().books[1]) && store().books.length === 2);
  await go('#/add'); form = $('form[data-act=add]');
  fill(form, { title: 'Late', author: 'A', totalPages: '300', target: yest }); form.requestSubmit(); await tick();
  ok('add form: a past date is refused with a message, nothing added', $('.msg').textContent.includes('today or a later date') && store().books.length === 2 && W().location.hash === '#/add', $('.msg').textContent);

  // (e) edit keeps the target
  const id = store().books[0].id;
  await go('#/edit/' + id); form = $('form[data-act=edit]');
  ok('edit form: no Finish by', form && !form.elements.target);
  fill(form, { title: 'Dated 2' }); form.requestSubmit(); await tick();
  ok('edit form: the book keeps its target', store().books[0].title === 'Dated 2' && store().books[0].target === ahead);

  // (f) finish sheet focus
  await put([bg('f', 'Focus')], [{ bookId: 'f', date: yest, page: 250 }]);
  await go('#/book/f'); await click('[data-act=finish]');
  ok('finish sheet: opens with focus on the sheet, not the close button', rc().open && D().activeElement === rc() && getComputedStyle(rc()).outlineStyle === 'none', D().activeElement?.outerHTML.slice(0, 60));
  ok('finish sheet: no outline on the sheet itself', getComputedStyle(rc()).outlineStyle === 'none');
  const x = rc().querySelector('.x'); x.focus();
  ok('finish sheet: the close button is still focusable', D().activeElement === x && x.tabIndex >= 0 && !!rc().querySelector('[data-act=recap-rate]') && rc().querySelector('[data-act=recap-rate]').tabIndex >= 0);
  await click('[data-act=recap-cancel]');
}
