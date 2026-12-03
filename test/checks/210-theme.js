import { L, ok, tick, D, W, open, go, store, $, $$, click, today, yest, v2 } from './helpers.js';

export default async function () {
// --- theme and colours: also run alone with ?themes, in a phone set to dark (see test/run.mjs) ---
  const phoneDark = W() && matchMedia('(prefers-color-scheme: dark)').matches, tag = phoneDark ? 'dark phone: ' : 'light phone: ';
  const rgb = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number);
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (a, b) => { const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const cs = (el) => W().getComputedStyle(el);
  const metas = () => [...D().querySelectorAll('meta[name="theme-color"]')].map((m) => m.content);
  const seedT = (theme) => {
    const d = v2([{ id: 'T', title: 'Theme book', author: 'A', totalPages: 300, createdOn: L.addDays(today, -9) }], [{ bookId: 'T', date: yest, page: 60 }]);
    if (theme) d.settings.theme = theme;
    localStorage.setItem('reading-tracker', JSON.stringify(d));
    return open('#/');
  };
  const NAVY = 'rgb(13, 19, 34)', WHITE = 'rgb(255, 255, 255)';

  await seedT('light');
  const fab = $('nav .fab');
  ok(tag + 'Light orange: bright fill, dark text >= 4.5', cs(fab).backgroundColor === 'rgb(240, 112, 63)' && contrast(cs(fab).color, cs(fab).backgroundColor) >= 4.5, cs(fab).backgroundColor + ' ' + cs(fab).color);
  const pct = $('.card .pct');
  ok(tag + 'Light orange: orange text >= 4.5 on its card', contrast(cs(pct).color, cs($('button.card')).backgroundColor) >= 4.5 && contrast(cs(pct).color, WHITE) >= 4.5, cs(pct).color);
  await go('#/settings');
  const on = $('.seg input:checked + span');
  ok(tag + 'Light orange: selected pill is the bright fill with dark text', cs(on).backgroundColor === 'rgb(240, 112, 63)' && contrast(cs(on).color, cs(on).backgroundColor) >= 4.5);

  await seedT('dark');
  ok(tag + 'Forced dark: navy ground, coral fill, both bar colours dark', D().documentElement.dataset.theme === 'dark' && cs(D().body).backgroundColor === NAVY && cs($('nav .fab')).backgroundColor === 'rgb(255, 122, 89)' && metas().every((c) => c === '#0d1322'), cs(D().body).backgroundColor + ' ' + metas());

  { const t = D().getElementById('toast'); t.hidden = false; const c = contrast(cs(t.querySelector('button')).color, cs(t).backgroundColor);
    ok(tag + 'Forced dark: Undo on the toast >= 4.5', c >= 4.5, c.toFixed(2) + ' ' + cs(t.querySelector('button')).color + ' on ' + cs(t).backgroundColor); t.hidden = true; }

  await seedT('light');
  { const t = D().getElementById('toast'); t.hidden = false; const c = contrast(cs(t.querySelector('button')).color, cs(t).backgroundColor);
    ok(tag + 'Forced light: Undo on the toast >= 4.5', c >= 4.5, c.toFixed(2)); t.hidden = true; }
  ok(tag + 'Forced light: white ground, both bar colours light', D().documentElement.dataset.theme === 'light' && cs(D().body).backgroundColor === WHITE && metas().every((c) => c === '#ffffff'), cs(D().body).backgroundColor + ' ' + metas());

  for (const t of [null, 'system']) {
    await seedT(t);
    ok(tag + 'System follows the phone (' + (t ?? 'no value') + ')', !D().documentElement.dataset.theme && cs(D().body).backgroundColor === (phoneDark ? NAVY : WHITE) && metas().join() === '#ffffff,#0d1322', cs(D().body).backgroundColor + ' ' + metas());
  }

  await seedT(null); await go('#/settings');
  ok(tag + 'Theme panel: System selected by default', $$('input[name=theme]').map((i) => i.value + (i.checked ? '*' : '')).join() === 'system*,light,dark');
  ok(tag + 'Theme options are 44px targets', $$('.seg input[name=theme]').every((i) => i.getBoundingClientRect().height >= 44));
  await click('input[name=theme][value=dark]');
  ok(tag + 'Choose a theme: dark at once, stays selected, stored', D().documentElement.dataset.theme === 'dark' && cs(D().body).backgroundColor === NAVY && $('input[name=theme][value=dark]').checked && store().settings.theme === 'dark' && metas().every((c) => c === '#0d1322'));
  await click('input[name=theme][value=system]');
  ok(tag + 'Choosing System again returns to the phone', !D().documentElement.dataset.theme && store().settings.theme === 'system' && metas().join() === '#ffffff,#0d1322');
  await click('input[name=theme][value=dark]');
  await open('#/settings');
  ok(tag + 'Theme survives restart', D().documentElement.dataset.theme === 'dark' && $('input[name=theme][value=dark]').checked);

  ok(tag + 'Theme in export: recorded and valid', store().settings.theme === 'dark' && !L.validateBlob(store()));
  const imp2 = async (text) => { const dt = new DataTransfer(); dt.items.add(new File([text], 'x.json')); const i = $('[data-act=import]'); $('#backup-msg').textContent = ''; i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); for (let n = 0; n < 50 && !$('#backup-msg').textContent; n++) await tick(20); };
  const noTheme = JSON.parse(JSON.stringify(store())); delete noTheme.settings.theme;
  await imp2(JSON.stringify(noTheme));
  ok(tag + 'Export without a theme imports as System', $('#backup-msg').textContent === 'Imported.' && !D().documentElement.dataset.theme && $('input[name=theme][value=system]').checked, $('#backup-msg').textContent);
  const lightExp = JSON.parse(JSON.stringify(store())); lightExp.settings.theme = 'light';
  await imp2(JSON.stringify(lightExp));
  ok(tag + 'Import applies the exported theme', D().documentElement.dataset.theme === 'light' && cs(D().body).backgroundColor === WHITE);
  const badExp = JSON.parse(JSON.stringify(store())); badExp.settings.theme = 'sepia';
  const snap2 = localStorage.getItem('reading-tracker');
  await imp2(JSON.stringify(badExp));
  ok(tag + 'Unknown theme in a file is rejected', $('#backup-msg').textContent.includes('Nothing was changed') && localStorage.getItem('reading-tracker') === snap2, $('#backup-msg').textContent);
}
