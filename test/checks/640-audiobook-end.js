import { L, ok, tick, D, open, store, $, $$, rc, click, today, yest, d2, v2, go, until } from './helpers.js';

// --- audiobook-end-and-log: a book at its end asks to be finished on Home; an audiobook's book page log shows times ---
export default async function () {
  const mk = (id, title, extra = {}) => ({ id, title, author: 'Au', totalPages: 300, startedOn: L.addDays(today, -14), createdOn: L.addDays(today, -20), ...extra });
  const row = (title) => $$('button.book').find((b) => b.textContent.includes(title));
  const seed = v2([mk('a', 'Done Listening', { format: 'audio', totalPages: 339 }), mk('p', 'Still Reading')],
    [{ bookId: 'a', date: d2, page: 316 }, { bookId: 'a', date: yest, page: 339 }, { bookId: 'p', date: yest, page: 120 }]);
  localStorage.setItem('reading-tracker', JSON.stringify(seed));
  await open('#/');

  // Home: the audiobook at its end
  const end = row('Done Listening');
  ok('audiobook end: Home row says At the end · tap to finish', !!end && end.textContent.includes('At the end · tap to finish') && !end.textContent.includes('left'), end && end.textContent);
  ok('audiobook end: a book not at its end keeps its left line', row('Still Reading')?.textContent.includes('180 left'));
  await click(end); await tick(80);
  ok('audiobook end: tapping the row opens the finish sheet, not the log window', rc().open && rc().textContent.includes('Done Listening') && !D().getElementById('log').open);
  await click('[data-act=recap-cancel]'); await tick(120);
  ok('audiobook end: Not finished yet keeps it reading with the prompt', store().books[0].status === 'reading' && row('Done Listening')?.textContent.includes('tap to finish'));
  await click(row('Still Reading')); await tick(80);
  ok('audiobook end: other rows still open the log window', D().getElementById('log').open && !rc().open);
  D().getElementById('log').close(); await tick();

  // book page log of the audiobook: At column, h min positions, +N min
  await go('#/book/a');
  $('details.log').open = true;
  const head = [...$('details.log thead tr').children].map((th) => th.textContent);
  const first = $('details.log tbody tr');
  ok('audiobook log: the position column reads At', head[1] === 'At', JSON.stringify(head));
  ok('audiobook log: position as hours and minutes, Read in minutes', first.textContent.includes('5 h 39 min') && first.textContent.includes('+23 min'), first.textContent);
  await click(first.querySelector('button.cell')); await tick(80);
  const sheet = D().getElementById('entry'), form = sheet.querySelector('form');
  ok('audiobook log: a row opens the entry sheet with hours and minutes', sheet.open && form.elements.h.value === '5' && form.elements.m.value === '39', sheet.innerHTML.slice(0, 200));
  form.elements.m.value = '30'; form.requestSubmit(); await tick(80);
  ok('audiobook log: saving the sheet changes the position', store().entries.find((e) => e.bookId === 'a' && e.date === yest)?.page === 330 && !sheet.open);

  // Done from Home finishes it: off Reading now, finish card shown (fresh data: the position was just edited)
  localStorage.setItem('reading-tracker', JSON.stringify(seed));
  await open('#/');
  await click(row('Done Listening')); await tick(80);
  await click('[data-act=recap-done]');
  await until(() => D().getElementById('milestone').open);
  ok('audiobook end: Done from Home finishes the book and shows the finish card', store().books[0].status === 'finished' && D().getElementById('milestone').open);
  await click('[data-act=milestone-close]'); await tick(120);
  ok('audiobook end: the finished book leaves Reading now', !row('Done Listening'));

  // paper keeps the page column and the inline editor
  await go('#/book/p');
  $('details.log').open = true;
  ok('paper log: Page column and plain numbers', $('details.log thead tr').children[1].textContent === 'Page' && $('details.log tbody tr').textContent.includes('120') && $('details.log tbody tr').textContent.includes('+120'));
  await click($('details.log tbody button.cell')); await tick();
  ok('paper log: a row opens the inline editor', !!$('details.log input[name=day]') && !D().getElementById('entry').open);
}
