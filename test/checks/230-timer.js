import { L, ok, tick, W, open, txt, store, $, $$, sh, rc, click, go, today, yest, d2, v2, type, calc, openBook, setDay, save } from './helpers.js';

export default async function () {
  { // reading timer
    const TK = 'reading-tracker-timer', MIN = 60000;
    const seedR = (timer, extra = []) => { localStorage.removeItem(TK); const dd = v2([{ id: 'R1', title: 'Timed book', author: 'A', totalPages: 300, createdOn: L.addDays(today, -9) }, { id: 'R2', title: 'Other book', author: 'B', totalPages: 300, createdOn: L.addDays(today, -9) }, ...extra], [{ bookId: 'R1', date: d2, page: 100 }, { bookId: 'R2', date: d2, page: 50 }]); localStorage.setItem('reading-tracker', JSON.stringify(dd)); if (timer) localStorage.setItem(TK, JSON.stringify(timer)); return open('#/'); };
    const timerKey = () => JSON.parse(localStorage.getItem(TK));
    await seedR(null); await openBook('Timed');
    ok('timer: Start offered, no timer yet', !!sh().querySelector('[data-act=timer-start]') && !sh().querySelector('#elapsed') && !timerKey());
    await click('[data-act=timer-start]');
    ok('timer: start shows 0:00 running, Discard offered, stored outside the blob', sh().querySelector('#elapsed').textContent === '0:00' && !!sh().querySelector('[data-act=timer-discard]') && !sh().querySelector('[data-act=timer-start]') && timerKey().bookId === 'R1' && Number.isFinite(timerKey().start) && !('timer' in store()), JSON.stringify(timerKey()));
    ok('timer: Minutes shows at least 1', sh().querySelector('[name=minutes]').value === '1');
    await click('[data-act=timer-discard]');
    ok('timer: Discard stops it and saves nothing', !timerKey() && sh().open && store().entries.length === 2 && !!sh().querySelector('[data-act=timer-start]') && sh().querySelector('[name=minutes]').value === '');
    await click('[data-act=sheet-close]');
    // elapsed from a stored start in the past, across a closed window and a fresh page load
    await seedR({ bookId: 'R1', start: Date.now() - 32 * MIN - 20000 });
    ok('timer: Home card shows the mark, the other card does not', $$('button.book').find((b) => b.textContent.includes('Timed')).textContent.includes('Timer running') && !$$('button.book').find((b) => b.textContent.includes('Other')).textContent.includes('Timer running'));
    await openBook('Timed');
    ok('timer: elapsed counts from the stored start', /^32:\d\d$/.test(sh().querySelector('#elapsed').textContent), sh().querySelector('#elapsed').textContent);
    ok('timer: Minutes follows (32)', sh().querySelector('[name=minutes]').value === '32');
    ok('timer: the 1 s clock moves the elapsed text without a redraw', await (async () => { const el = sh().querySelector('#elapsed'), before = el.textContent; await tick(2200); return el.isConnected && el.textContent !== before; })());
    ok('timer: control sizes', sh().querySelector('[data-act=timer-discard]').getBoundingClientRect().height >= 44 && parseFloat(W().getComputedStyle(sh().querySelector('[name=minutes]')).fontSize) >= 16);
    await setDay(yest); type('page', 130); 
    ok('timer: still 32 after the position changes', sh().querySelector('[name=minutes]').value === '32' && calc().includes('+30 pages'), sh().querySelector('[name=minutes]').value);
    await save();
    ok('timer: save uses the timer minutes and stops it', !sh().open && !timerKey() && store().entries.some((e) => e.bookId === 'R1' && e.date === yest && e.page === 130 && e.minutes === 32), JSON.stringify(store().entries));
    ok('timer: Home mark gone after save', !txt().includes('Timer running'));
    // typed minutes win
    await seedR({ bookId: 'R1', start: Date.now() - 32 * MIN }); await openBook('Timed'); await setDay(yest);
    type('minutes', 20); type('page', 130);
    await tick(1300);
    ok('timer: typed minutes are not overwritten by the clock', sh().querySelector('[name=minutes]').value === '20');
    await save();
    ok('timer: typed minutes saved, timer stopped', store().entries.some((e) => e.bookId === 'R1' && e.date === yest && e.minutes === 20) && !timerKey());
    // a failed save keeps the timer
    await seedR({ bookId: 'R1', start: Date.now() - 5 * MIN }); await openBook('Timed'); await save();
    ok('timer: a refused save keeps the timer running', sh().open && !!timerKey());
    await click('[data-act=sheet-close]');
    ok('timer: closing the window keeps it running', !!timerKey());
    // another book
    await openBook('Other');
    ok('timer: other book says so and offers no Start', sh().textContent.includes('Timer running on Timed book') && !sh().querySelector('[data-act=timer-start]') && !sh().querySelector('#elapsed'));
    ok('timer: other book keeps its own prefill (empty)', sh().querySelector('[name=minutes]').value === '');
    await click('[data-act=sheet-close]');
    // Finished stops it
    await seedR({ bookId: 'R1', start: Date.now() - 5 * MIN }); await openBook('Timed'); await click('[data-act=log-finish]');
    ok('timer: Finished stops it', rc().open && !timerKey()); await click('[data-act=recap-cancel]');
    // pause and resume: paused time does not count
    await seedR({ bookId: 'R1', start: Date.now() - 10 * MIN - 5000 }); await openBook('Timed');
    await click('[data-act=timer-pause]');
    ok('timer: Pause stores pausedAt, shows Paused with Resume and Discard', Number.isFinite(timerKey().pausedAt) && sh().querySelector('.timer').textContent.includes('Paused') && !!sh().querySelector('[data-act=timer-resume]') && !sh().querySelector('[data-act=timer-pause]') && !!sh().querySelector('[data-act=timer-discard]'), JSON.stringify(timerKey()));
    ok('timer: paused clock is frozen', await (async () => { const before = sh().querySelector('#elapsed').textContent; await tick(1300); return /^10:0\d$/.test(before) && sh().querySelector('#elapsed').textContent === before; })());
    ok('timer: paused Minutes shows the frozen value', sh().querySelector('[name=minutes]').value === '10');
    await click('[data-act=sheet-close]');
    ok('timer: Home mark says paused with minutes', $$('button.book').find((b) => b.textContent.includes('Timed')).textContent.includes('Timer paused · 10 min') && !txt().includes('Timer running'));
    await openBook('Other');
    ok('timer: other book says paused', sh().textContent.includes('Timer paused on Timed book') && !sh().querySelector('[data-act=timer-start]'));
    await click('[data-act=sheet-close]');
    // paused 30 min ago after 10 min of reading, across a page load: Resume continues from 10
    await seedR({ bookId: 'R1', start: Date.now() - 40 * MIN, pausedAt: Date.now() - 30 * MIN }); await openBook('Timed');
    ok('timer: paused across a reload still shows 10', /^10:0\d$/.test(sh().querySelector('#elapsed').textContent), sh().querySelector('#elapsed').textContent);
    await click('[data-act=timer-resume]');
    ok('timer: Resume drops pausedAt and continues from the paused value', !('pausedAt' in timerKey()) && /^10:0\d$/.test(sh().querySelector('#elapsed').textContent) && !!sh().querySelector('[data-act=timer-pause]') && sh().querySelector('[name=minutes]').value === '10', JSON.stringify(timerKey()));
    await click('[data-act=sheet-close]');
    // Pause, Resume and Discard leave a half-filled Add form behind the window alone; Today's mark follows Discard
    await seedR({ bookId: 'R1', start: Date.now() - 5 * MIN }); await go('#/add');
    $('form[data-act=add]').elements.title.value = 'Half typed';
    await click('[data-act=log-open]'); await click('[data-act=log-pick][data-id=R1]');
    await click('[data-act=timer-pause]'); await click('[data-act=timer-resume]'); await click('[data-act=timer-discard]');
    await click('[data-act=sheet-close]');
    ok('timer: Pause, Resume and Discard keep the typed Add title', $('form[data-act=add]')?.elements.title.value === 'Half typed' && !timerKey());
    await seedR({ bookId: 'R1', start: Date.now() - 5 * MIN }); await openBook('Timed');
    await click('[data-act=timer-pause]'); await click('[data-act=timer-discard]'); await click('[data-act=sheet-close]');
    ok('timer: Discard clears the Today mark', !txt().includes('Timer paused') && !txt().includes('Timer running'), txt());
    // stale: book gone or not reading, or damaged value
    await seedR({ bookId: 'GONE', start: Date.now() - 5 * MIN });
    ok('timer: a timer on a missing book is ignored and removed', !txt().includes('Timer running') && !timerKey());
    await seedR({ bookId: 'R3', start: Date.now() - 5 * MIN }, [{ id: 'R3', title: 'Done book', author: 'C', totalPages: 100, status: 'finished', finishedOn: yest, createdOn: L.addDays(today, -9) }]);
    ok('timer: a timer on a finished book is removed', !txt().includes('Timer running') && !timerKey());
    await seedR(null); localStorage.setItem(TK, '{not json'); await open('#/'); await openBook('Timed');
    ok('timer: a damaged value is ignored, Start offered', !!sh().querySelector('[data-act=timer-start]'));
    await click('[data-act=sheet-close]'); localStorage.removeItem(TK);
  }
}
