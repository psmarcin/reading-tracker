import { L, ok, tick, D, open, $, v2, tokHex } from './helpers.js';

// --- one-orange: light mode has one fill orange; the shelf lead sits on its count's baseline ---
export default async function () {
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const hex = (rgb) => '#' + rgb.match(/\d+(\.\d+)?/g).slice(0, 3).map((n) => Math.round(Number(n)).toString(16).padStart(2, '0')).join('');
  const cs = (el) => D().defaultView.getComputedStyle(el);
  const tok = tokHex, raw = (name) => cs(D().documentElement).getPropertyValue(name).trim();
  const today = L.localDate(new Date()), yest = L.addDays(today, -1);
  const bk = (id, extra = {}) => ({ id, title: 'Book ' + id, author: 'A. Writer', totalPages: 300, createdOn: L.addDays(today, -400), ...extra });
  localStorage.setItem('reading-tracker', JSON.stringify(v2([bk('f', { status: 'finished', startedOn: L.addDays(today, -20), finishedOn: yest, rating: 4 }), bk('r')],
    [{ bookId: 'f', date: yest, page: 300 }, { bookId: 'r', date: L.addDays(today, -2), page: 20 }])));
  await open('#/shelf'); D().documentElement.setAttribute('data-theme', 'light'); await tick();

  const acc = tok('--accent');
  const fills = { 'Add book': hex(cs($('a.btn.add')).backgroundColor), 'Log button': hex(cs($('nav .fab')).backgroundColor), 'progress bar': hex(cs($('.meter i')).backgroundColor), 'Books count': hex(cs($('.lead b')).color) };
  ok('light: one fill orange for buttons, bars and the Books count', Object.values(fills).every((c) => c === acc) && acc === '#e8622c', JSON.stringify(fills));
  ok('light: the fill orange is >= 3:1 on page and card, dark text on it >= 4.5:1', cr(acc, '#ffffff') >= 3 && cr(acc, tok('--card')) >= 3 && cr(tok('--accent-text'), acc) >= 4.5);
  ok('light: no separate big-number oranges remain', raw('--accent-big') === '' && raw('--accent-big-card') === '', raw('--accent-big') + '|' + raw('--accent-big-card'));

  const mark = () => { const i = D().createElement('i'); i.style.cssText = 'display:inline-block;width:0;height:0'; return i; }; // a 0-height inline box sits on its line's baseline
  const nm = mark(), tm = mark(); $('.lead b').append(nm); $('.lead span').append(tm);
  const nb = nm.getBoundingClientRect().bottom, tb = tm.getBoundingClientRect().bottom; nm.remove(); tm.remove();
  ok('shelf lead: the last text line sits on the count\'s baseline', Math.abs(nb - tb) <= 1, nb.toFixed(1) + ' vs ' + tb.toFixed(1));
}
