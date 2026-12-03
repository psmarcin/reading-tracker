import { ok, tick, D, W, open, $, $$, txt, v2, today } from './helpers.js';

// --- escape by default: html`` escapes what it interpolates; a hostile title shows as text on every screen ---
export default async function () {
  await open('#/');
  const { html, raw } = await W().eval("import('/js/ui.js')");
  const evil = '<img src=x onerror=alert(1)>';
  ok('html: strings and numbers are escaped', String(html`<b>${evil}</b>${7}`) === '<b>&#60;img src=x onerror=alert(1)&#62;</b>7', String(html`<b>${evil}</b>`));
  ok('html: nested html and raw() pass through', String(html`<p>${html`<i>${'a&b'}</i>`}${raw('<br>')}</p>`) === '<p><i>a&#38;b</i><br></p>');
  ok('html: arrays join, null, undefined and false vanish', String(html`[${[html`<i>1</i>`, '<2>']}${null}${undefined}${false}]`) === '[<i>1</i>&#60;2&#62;]');
  ok('html: zero renders', String(html`${0}`) === '0');
  const mk = (id, extra) => ({ id, title: evil, author: '<b>A</b>', totalPages: 300, createdOn: '2025-01-01', ...extra });
  localStorage.setItem('reading-tracker', JSON.stringify(v2([
    mk('r1', { status: 'reading', startedOn: today }),
    mk('f1', { status: 'finished', startedOn: today, finishedOn: today, rating: 4, note: evil }),
  ], [{ bookId: 'r1', date: today, page: 20 }, { bookId: 'f1', date: today, page: 300 }])));
  for (const [hash, where] of [['#/', 'Today'], ['#/shelf', 'Shelf'], ['#/book/r1', 'the book page'], ['#/book/f1', 'a finished book page'], ['#/stats', 'Stats'], ['#/log', 'the log']]) {
    await open(hash);
    if (where === 'Stats') { await $$('[data-act=period]').find((b) => b.dataset.kind === 'day').click(); await tick(); }
    ok('escape: no injected element on ' + where, !$('#app img[src=x]'), D().getElementById('app').innerHTML.slice(0, 300));
    ok('escape: title shown as text on ' + where, txt().includes(evil), txt().slice(0, 200));
  }
}
