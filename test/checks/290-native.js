import { L, ok, tick, D, W, open, go, store, $, sh, click, fill, today, yest, v2, type } from './helpers.js';

export default async function () {
// --- native feel: pointer gestures, edge back, pressed state, no selection, text size, theme before paint ---
  const ptr = (el, type, x, y, id = 7) => el.dispatchEvent(new (W().PointerEvent)(type, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y }));
  const drag = async (el, dy, ms) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; ptr(el, 'pointerdown', x, y); await tick(ms); ptr(el, 'pointermove', x, y + dy / 2); ptr(el, 'pointermove', x, y + dy); ptr(el, 'pointerup', x, y + dy); await tick(); };
  const cs = (el) => W().getComputedStyle(el);
  const seedN = (extra = {}) => { const d = v2([{ id: 'N', title: 'Native book', author: 'A', totalPages: 300, createdOn: L.addDays(today, -9) }, { id: 'M', title: 'Second book', author: 'B', totalPages: 300, createdOn: L.addDays(today, -9) }], [{ bookId: 'N', date: yest, page: 60 }]); Object.assign(d.settings, extra); localStorage.setItem('reading-tracker', JSON.stringify(d)); return open('#/'); };

  await seedN({ theme: 'dark' });
  const inline = [...D().head.querySelectorAll('script:not([src])')].find((s) => s.textContent.includes('reading-tracker'));
  D().documentElement.removeAttribute('data-theme'); W().eval(inline.textContent);
  ok('theme before paint: inline head script sets data-theme from the stored blob', !!inline && D().documentElement.dataset.theme === 'dark');
  localStorage.setItem('reading-tracker', '{bad'); D().documentElement.removeAttribute('data-theme');
  let threw = false; try { W().eval(inline.textContent); } catch { threw = true; }
  ok('theme before paint: bad storage does not throw and sets nothing', !threw && !D().documentElement.dataset.theme);

  await seedN();
  ok('text size: root is 16px with the default phone size and body uses rem', cs(D().documentElement).fontSize === '16px' && cs(D().body).fontSize === '16px', cs(D().documentElement).fontSize);
  ok('text size: clamp math', [13, 17].every((p) => L.baseFontPx(p) === 16) && L.baseFontPx(40) === 20);
  await go('#/add'); const btn = $('nav .fab'), inp = $('input[name=title]');
  ok('no selection: buttons are user-select none, text fields are not', cs(btn).webkitUserSelect === 'none' && cs(inp).webkitUserSelect !== 'none' && cs(inp).userSelect !== 'none', cs(inp).webkitUserSelect);
  ok('no selection: not set on body, main or dialog', [D().body, $('main'), sh()].every((e) => cs(e).webkitUserSelect !== 'none'));
  const rules = [...D().styleSheets].flatMap((s) => [...s.cssRules]).map((r) => r.selectorText || '').join(' ');
  ok('pressed state: :active styles for cards, rows, Back and tab links', ['button.card:active', '.back:active', 'nav a:active', '.plain a:active'].every((s) => rules.includes(s)));

  // swipe down on the log window
  await seedN(); await click('nav .fab');
  ok('swipe down: log window open with a taller top strip', sh().open && sh().querySelector('.grab').getBoundingClientRect().height >= 24 && cs(sh().querySelector('.grab')).touchAction === 'none');
  await click('[data-act=log-book][data-id="N"], [data-act=log-pick][data-id="N"]');
  type('page', 90);
  const before = JSON.stringify(store()), h = sh().offsetHeight;
  await drag(sh().querySelector('.grab'), 20, 300);
  ok('swipe down: a short slow drag keeps the window open and snaps back', sh().open, sh().style.transform);
  await tick(260);
  ok('swipe down: no leftover transform after snap back', sh().style.transform === '');
  await drag(sh().querySelector('.grab'), Math.round(h / 2), 300);
  ok('swipe down: drag past a quarter closes, saves nothing, unlocks the page', !sh().open && JSON.stringify(store()) === before && !D().documentElement.classList.contains('locked'), String(sh().open));
  await click('nav .fab');
  ok('swipe down: reopen is in its normal place', sh().open && sh().style.transform === '');
  await drag(sh().querySelector('.grab'), 60, 10);
  ok('swipe down: a quick flick closes', !sh().open);
  await click('nav .fab');
  const body = sh().querySelector('header');
  await drag(body, 300, 10);
  ok('swipe down: a drag that starts outside the top strip does nothing', sh().open);
  sh().close(); await tick();

  // pause sheet
  await go('#/book/N'); await click('[data-act=pause]');
  const ps = D().getElementById('pause');
  await drag(ps.querySelector('.grab'), Math.round(ps.offsetHeight / 2), 300);
  ok('swipe down: closes the pause sheet and the book stays', !ps.open && store().books.find((b) => b.id === 'N').status === 'reading');

  // edge swipe back
  const edge = D().getElementById('edge'), swipe = async (dx = 120) => { ptr(edge, 'pointerdown', 2, 300); ptr(edge, 'pointermove', 2 + dx / 2, 305); ptr(edge, 'pointerup', 2 + dx, 305); await tick(); };
  ok('edge swipe: strip is there on a book page, 44px or more of height, pan-y', !edge.hidden && cs(edge).touchAction === 'pan-y' && edge.getBoundingClientRect().height > 600);
  await swipe();
  ok('edge swipe: back from a reading book shows Home', W().location.hash === '#/' || W().location.hash === '', W().location.hash);
  ok('edge swipe: strip hidden on Home', edge.hidden);
  await go('#/book/N'); await swipe(20);
  ok('edge swipe: a short swipe does nothing', W().location.hash === '#/book/N');
  await go('#/calendar'); ok('edge swipe: no strip on the Calendar, a tab', edge.hidden);
  await go('#/edit/N');
  fill($('form[data-act=edit]'), { title: 'Changed title' });
  ok('edge swipe: not on the edit form', edge.hidden);
  await swipe();
  ok('edge swipe: edit form ignores it and keeps the typed title', W().location.hash === '#/edit/N' && $('form[data-act=edit]').elements.title.value === 'Changed title');
}
