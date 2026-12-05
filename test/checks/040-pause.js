import { L, ok, tick, W, open, go, store, $, $$, click, today, yest, d2, d3, v2, dlg, seed } from './helpers.js';

export default async function () {
  // one book read and one in progress (Klara is the only book on Home)
  const klara = { id: 'klara', title: 'Klara <i>', author: 'Kazuo Ishiguro', totalPages: 303, createdOn: d3 };
  await seed([{ id: 'wind', title: 'Wind', author: 'Patrick Rothfuss', totalPages: 662, startPage: 400, status: 'finished', finishedOn: yest, rating: 5, createdOn: d3 }, klara],
    [{ bookId: 'wind', date: d3, page: 410 }, { bookId: 'wind', date: d2, page: 420 }, { bookId: 'wind', date: yest, page: 662 }]);
  // --- pause, quit, resume ---
  await go('#/book/' + klara.id);
  ok('Pause button, no DNF button on a reading book', !!$('[data-act=pause]') && !$('[data-act=dnf]'));
  await click('[data-act=pause]');
  ok('Pause options: 1 week, 1 month, Indefinitely, Quit reading', dlg('pause').open && [...dlg('pause').querySelectorAll('.opt b')].map((b) => b.textContent).join() === '1 week,1 month,Indefinitely,Until a date,Quit reading');
  ok('each option shows its return date', dlg('pause').textContent.includes(L.pauseEnd(today, 'week').slice(8).replace(/^0/, '')) && dlg('pause').querySelectorAll('.opt small').length === 5);
  await click('[data-kind=week]');
  ok('Pause for a week: leaves Home, returns in 7 days', !dlg('pause').open && !$$('button.book').length && store().books[1].status === 'paused' && store().books[1].pausedUntil === L.addDays(today, 7) && store().books[1].statusLog.at(-1).until === L.addDays(today, 7));
  await go('#/book/' + klara.id);
  ok('paused page says when it returns', $('.pausenote').textContent.startsWith('Returns on ') && !!$('[data-act=resume]'));
  await go('#/shelf');
  ok('shelf lists the paused book with its page', $$('details.fold summary').some((x) => x.textContent === 'Paused (1)') && !!$('.plain a[href="#/book/' + klara.id + '"]'));
  await click('[data-act=resume]');
  ok('Resume a paused book', $$('button.book').length === 1 && store().books[1].status === 'reading' && store().books[1].pausedUntil === null);
  await go('#/book/' + klara.id); await click('[data-act=pause]'); await click('[data-kind=quit]');
  ok('Quit: DNF, leaves Home', !$$('button.book').length && store().books[1].status === 'dnf' && store().books[1].statusLog.at(-1).status === 'dnf');
  await go('#/shelf');
  ok('shelf shows DNF', $$('details.fold summary').some((x) => x.textContent === 'DNF (1)'));
  await click('[data-act=resume]');
  ok('Resume a DNF book', $$('button.book').length === 1 && store().books[1].status === 'reading');
  await go('#/book/' + klara.id); await click('[data-act=pause]'); await click('[data-kind=indef]');
  ok('Indefinite pause stores no return date', store().books[1].status === 'paused' && store().books[1].pausedUntil === null);
  await go('#/book/' + klara.id);
  ok('indefinite page says so', $('.pausenote').textContent.includes('until you resume'));

  // --- pause until a date ---
  await click('[data-act=resume]');
  const pickPause = async (v) => { const i = dlg('pause').querySelector('input[data-act=pause-date]'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); await tick(); };
  await go('#/book/' + klara.id); await click('[data-act=pause]');
  const pi = dlg('pause').querySelector('input[data-act=pause-date]');
  ok('until a date: native date input, min tomorrow, transparent over a 44px row', pi.type === 'date' && pi.min === L.addDays(today, 1) && W().getComputedStyle(pi).opacity === '0' && pi.closest('label').getBoundingClientRect().height >= 44 && parseFloat(W().getComputedStyle(pi).fontSize) >= 16);
  await pickPause(today);
  ok('until a date: today refused with a message, book stays reading', dlg('pause').open && dlg('pause').querySelector('.msg').textContent.includes('tomorrow') && store().books[1].status === 'reading');
  await pickPause('');
  ok('until a date: an empty date is refused too', dlg('pause').open && store().books[1].status === 'reading' && dlg('pause').querySelector('.msg').textContent.length > 0);
  const pdate = L.addDays(today, 18);
  await pickPause(pdate);
  ok('until a date: pauses, leaves Home, stores the date and logs it', !dlg('pause').open && !$$('button.book').length && store().books[1].status === 'paused' && store().books[1].pausedUntil === pdate && store().books[1].statusLog.at(-1).until === pdate);
  await go('#/book/' + klara.id);
  ok('until a date: the page says it returns on that date', $('.pausenote').textContent === 'Returns on ' + new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(pdate + 'T12:00')), $('.pausenote').textContent);
  ok('until a date: returns on that day, not the day before', L.returnPaused(store(), L.addDays(pdate, -1)).returned.length === 0 && L.returnPaused(store(), pdate).returned[0] === klara.id);
  await click('[data-act=resume]');

  // --- paused books return ---
  const paused = (specs) => { let d = v2(specs.map(([id, title]) => ({ id, title, totalPages: 200, createdOn: L.addDays(today, -30) })), []); for (const [id, , until] of specs) d = L.setStatus(d, id, 'paused', L.addDays(today, -7), until); return d; };
  localStorage.setItem('reading-tracker', JSON.stringify(paused([['p1', 'Back One', today], ['p2', 'Still Away', L.addDays(today, 1)]]))); await open('#/');
  ok('One book back: reading again, one message names it', dlg('back').open && dlg('back').textContent.includes('Back One') && !dlg('back').textContent.includes('Still Away') && dlg('back').textContent.includes('is back') && store().books[0].status === 'reading' && store().books[1].status === 'paused', dlg('back').textContent);
  ok('One book back: saved with the status log', store().books[0].statusLog.at(-1).status === 'reading' && $$('button.book').length === 1);
  await click('[data-act=back-close]');
  ok('message closes with OK', !dlg('back').open);
  localStorage.setItem('reading-tracker', JSON.stringify(paused([['p1', 'Back One', L.addDays(today, -1)], ['p2', 'Back Two', today], ['p3', 'Away', L.addDays(today, 3)]]))); await open('#/');
  ok('Several at once: one message names both', dlg('back').open && dlg('back').querySelectorAll('.backlist div').length === 2 && dlg('back').textContent.includes('2 paused books are back') && dlg('back').textContent.includes('Back One') && dlg('back').textContent.includes('Back Two') && $$('button.book').length === 2, dlg('back').textContent);
  await click('[data-act=back-close]');
  await go('#/calendar'); await go('#/');
  ok('no message when nothing returned', !dlg('back').open);
  localStorage.setItem('reading-tracker', JSON.stringify(paused([['p1', 'Forever', null]]))); await open('#/');
  const old = JSON.parse(localStorage.getItem('reading-tracker')); old.books[0].statusLog[0].on = L.addDays(today, -90); localStorage.setItem('reading-tracker', JSON.stringify(old)); await open('#/');
  ok('Indefinite pause: still paused months later, no message', !dlg('back').open && store().books[0].status === 'paused' && !$$('button.book').length);
}
