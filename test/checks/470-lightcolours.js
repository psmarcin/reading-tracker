import { L, ok, tick, D, open, $, $$, v2 } from './helpers.js';

// --- light-colours: big accent number, gold stars and today ring in light mode; dark unchanged ---
export default async function () {
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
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
  ok('light: books-this-year number uses --accent-big', bigC === tok('--accent-big') && bigC === '#ee6a37', bigC + ' vs ' + tok('--accent-big'));
  ok('light: big number is close to the accent fill and >= 3:1 on the page', cr(bigC, bg) >= 3 && cr(bigC, '#ffffff') >= 3, bigC + ' on ' + bg + ' = ' + cr(bigC, bg).toFixed(2));
  const dist = Math.hypot(...[1, 3, 5].map((i) => parseInt(bigC.slice(i, i + 2), 16) - parseInt(tok('--accent').slice(i, i + 2), 16)));
  ok('light: big number within a small distance of --accent', dist < 20, String(dist.toFixed(1)));
  ok('light: card-safe big number (finish recap) is >= 3:1 on the card', cr(tok('--accent-big-card'), tok('--card')) >= 3, cr(tok('--accent-big-card'), tok('--card')).toFixed(2));
  ok('light: small orange text still uses --accent-ink (>= 4.5:1)', cr(tok('--accent-ink'), '#ffffff') >= 4.5);

  // stars: gold fill, darker gold outline >= 3:1 on page and card
  const star = tok('--star'), line = tok('--gold-line');
  ok('light: star fill is a bright gold', star === '#f5b301', star);
  ok('light: star outline is a darker gold, >= 3:1 on page and card', cr(line, '#ffffff') >= 3 && cr(line, tok('--card')) >= 3, cr(line, '#ffffff').toFixed(2) + ' / ' + cr(line, tok('--card')).toFixed(2));
  await open('#/year/' + year); theme('light'); await tick();
  const fl = $('.stars i.fl');
  ok('light: filled star on the year page has the gold outline', !!fl && hex(cs(fl).webkitTextStrokeColor) === tok('--star-edge') && parseFloat(cs(fl).webkitTextStrokeWidth) >= 0.5, fl && cs(fl).webkitTextStrokeColor + ' ' + cs(fl).webkitTextStrokeWidth);
  ok('light: the gradient of a star starts from --star', !!fl && cs(fl).backgroundImage.includes('rgb(245, 179, 1)'), fl && cs(fl).backgroundImage);
  const empty = $$('.stars i').find((i) => !i.classList.contains('fl'));
  ok('light: empty stars get no outline', !empty || parseFloat(cs(empty).webkitTextStrokeWidth) === 0, empty && cs(empty).webkitTextStrokeWidth);

  // today ring
  await open('#/'); theme('light'); await tick();
  const mark = $('.dot.today .mark');
  ok('light: today dot ring uses --gold-line and is >= 3:1 on the page', !!mark && cs(mark).boxShadow.includes(line === '#a8740a' ? 'rgb(168, 116, 10)' : line), mark && cs(mark).boxShadow);
  await open('#/calendar'); theme('light'); await tick();
  const md = $('.mday.today');
  ok('light: calendar today outline uses --gold-line', !!md && hex(cs(md).outlineColor) === line, md && cs(md).outlineColor);
  ok('light: amber text token keeps 4.5:1', cr(tok('--today'), '#ffffff') >= 4.5 && cr(tok('--today'), tok('--card2')) >= 4.5, cr(tok('--today'), tok('--card2')).toFixed(2));

  // dark: unchanged
  await open('#/shelf'); theme('dark'); await tick();
  ok('dark: big number, stars and ring keep their old colours', hex(cs($('.lead b')).color) === '#ff7a59' && tok('--accent-big') === '#ff7a59' && tok('--star') === '#ffc463' && tok('--gold-line') === '#ffc463' && tok('--star-edge') === 'transparent' && tok('--today') === '#ffc463', tok('--accent-big') + ' ' + tok('--star'));
}
