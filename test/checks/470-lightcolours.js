import { L, ok, tick, D, W, open, $, $$, v2 } from './helpers.js';

// --- light-colours: big accent number, gold stars with an orange outline, amber today ring and gold listening colour in light mode (warm-today); dark unchanged ---
export default async function () {
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const rgb = (h) => 'rgb(' + [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ') + ')';
  const hex = (rgb) => '#' + rgb.match(/\d+(\.\d+)?/g).slice(0, 3).map((n) => Math.round(Number(n)).toString(16).padStart(2, '0')).join('');
  const cs = (el) => D().defaultView.getComputedStyle(el);
  const tok = (name) => cs(D().documentElement).getPropertyValue(name).trim();
  const theme = (t) => D().documentElement.setAttribute('data-theme', t);
  const today = L.localDate(new Date()), yest = L.addDays(today, -1), year = today.slice(0, 4);
  const bk = (id, extra = {}) => ({ id, title: 'Book ' + id, author: 'A. Writer', totalPages: 300, createdOn: L.addDays(today, -400), ...extra });
  const books = [bk('f', { status: 'finished', startedOn: L.addDays(today, -20), finishedOn: yest, rating: 4.25 }), bk('r')];
  const entries = [{ bookId: 'f', date: yest, page: 300 }, { bookId: 'r', date: L.addDays(today, -2), page: 20 }];
  const put = (hash) => { localStorage.setItem('reading-tracker', JSON.stringify(v2(books, entries))); return open(hash); };

  await put('#/shelf'); theme('light'); await tick();
  const bg = hex(cs(D().body).backgroundColor);
  const big = $('.lead b'), bigC = hex(cs(big).color);
  ok('light: books-this-year number uses --accent', bigC === tok('--accent') && bigC === '#e8622c', bigC + ' vs ' + tok('--accent'));
  ok('light: big number is close to the accent fill and >= 3:1 on the page', cr(bigC, bg) >= 3 && cr(bigC, '#ffffff') >= 3, bigC + ' on ' + bg + ' = ' + cr(bigC, bg).toFixed(2));
  ok('light: the accent is >= 3:1 on the card too (finish recap)', cr(tok('--accent'), tok('--card')) >= 3, cr(tok('--accent'), tok('--card')).toFixed(2));
  ok('light: small orange text still uses --accent-ink (>= 4.5:1)', cr(tok('--accent-ink'), '#ffffff') >= 4.5);

  // stars: gold fill, burnt-orange outline >= 3:1 on page and card (colour-polish: no dirty yellow)
  const star = tok('--star'), edge = tok('--star-edge'), line = tok('--today-ring');
  ok('light: star fill is a bright gold', star === '#f5b301', star);
  ok('light: star outline is the small-text orange, >= 3:1 on page and card', edge === tok('--accent-ink') && cr(edge, '#ffffff') >= 3 && cr(edge, tok('--card')) >= 3, edge);
  ok('light: today ring is a warm amber, >= 3:1 on page and card', line === '#d57000' && cr(line, '#ffffff') >= 3 && cr(line, tok('--card')) >= 3, line);
  ok('light: icon background is the app orange', (await (await W().fetch('icons/icon.svg')).text()).includes('fill="' + tok('--accent') + '"'));
  await open('#/year/' + year); theme('light'); await tick();
  const fl = $('.stars i.fl');
  ok('light: filled star on the year page has the gold outline', !!fl && hex(cs(fl).webkitTextStrokeColor) === tok('--star-edge') && parseFloat(cs(fl).webkitTextStrokeWidth) >= 0.5, fl && cs(fl).webkitTextStrokeColor + ' ' + cs(fl).webkitTextStrokeWidth);
  ok('light: the gradient of a star starts from --star', !!fl && cs(fl).backgroundImage.includes('rgb(245, 179, 1)'), fl && cs(fl).backgroundImage);
  const empty = $$('.stars i').find((i) => !i.classList.contains('fl'));
  ok('light: empty stars get no outline', !empty || parseFloat(cs(empty).webkitTextStrokeWidth) === 0, empty && cs(empty).webkitTextStrokeWidth);

  // today ring
  await open('#/'); theme('light'); await tick();
  const mark = $('.dot.today .mark');
  ok('light: today dot ring uses --gold-line and is >= 3:1 on the page', !!mark && cs(mark).boxShadow.includes(rgb(line)), mark && cs(mark).boxShadow);
  await open('#/calendar'); theme('light'); await tick();
  const md = $('.mday.today');
  const mdb = md?.querySelector('b'); // Goal view: today's ring sits on its number circle (calendar-range)
  ok('light: calendar today ring uses --today-ring', !!mdb && cs(mdb).boxShadow.includes(rgb(line)), mdb && cs(mdb).boxShadow);
  ok('light: waiting text is a deep orange and keeps 4.5:1', tok('--today') === '#b93d0b' && cr(tok('--today'), '#ffffff') >= 4.5 && cr(tok('--today'), tok('--card2')) >= 4.5, cr(tok('--today'), tok('--card2')).toFixed(2));

  // listening colour: the star gold, like dark mode (no blue, no mustard)
  await open('#/month/' + today.slice(0, 7)); theme('light'); await tick();
  const key = $('.splitkey .a b');
  ok('light: listening key dot is the star gold', !!key && hex(W().getComputedStyle(key, '::before').backgroundColor) === tok('--star'), key && W().getComputedStyle(key, '::before').backgroundColor);

  // dark: unchanged
  await open('#/shelf'); theme('dark'); await tick();
  ok('dark: big number, stars and ring keep their old colours', hex(cs($('.lead b')).color) === '#ff7a59' && tok('--accent') === '#ff7a59' && tok('--star') === '#ffc463' && tok('--today-ring') === '#ffc463' && tok('--star-edge') === 'transparent' && tok('--today') === '#ffc463', tok('--accent') + ' ' + tok('--star'));
}
