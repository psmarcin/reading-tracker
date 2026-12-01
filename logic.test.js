import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from './logic.js';

const book = (over = {}) => ({ id: 'a', title: 'A', totalPages: 662, startPage: 0, status: 'reading', finishedOn: null, rating: null, createdOn: '2026-01-01', ...over });
const mk = (books, entries) => ({ version: 1, books, entries: entries.map(([bookId, date, page]) => ({ bookId, date, page })) });
// n consecutive days ending on `end`, 10 pages each
const run = (end, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [L.addDays(end, -i), 10]));
const T = '2026-12-10'; // a Thursday

test('date helpers', () => {
  assert.equal(L.addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(L.addDays('2026-12-31', 1), '2027-01-01');
  // DST boundaries (EU: 2026-03-29 and 2026-10-25) must not skip or repeat a day
  assert.equal(L.addDays('2026-03-28', 1), '2026-03-29');
  assert.equal(L.addDays('2026-03-29', 1), '2026-03-30');
  assert.equal(L.addDays('2026-10-25', 1), '2026-10-26');
  assert.equal(L.diffDays('2026-03-28', '2026-03-30'), 2);
  assert.equal(L.weekStart('2026-12-10'), '2026-12-07'); // Thursday -> Monday
  assert.equal(L.weekStart('2026-12-07'), '2026-12-07'); // Monday
  assert.equal(L.weekStart('2026-12-13'), '2026-12-07'); // Sunday
  assert.equal(L.localDate(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
});

test('preselect: yesterday before noon, today from noon', () => {
  assert.equal(L.preselectDate(T, 8), '2026-12-09');
  assert.equal(L.preselectDate(T, 11), '2026-12-09');
  assert.equal(L.preselectDate(T, 12), T);
  assert.equal(L.preselectDate(T, 15), T);
});

test('pages read: delta from previous entry, from start page, and after backfill', () => {
  let d = mk([book()], [['a', '2026-12-07', 300], ['a', '2026-12-08', 324]]);
  assert.equal(L.pagesByDay(d)['2026-12-08'], 24);

  d = mk([book({ startPage: 50 })], [['a', '2026-12-07', 80]]);
  assert.equal(L.pagesByDay(d)['2026-12-07'], 30);
  assert.equal(L.currentPage(mk([book({ startPage: 50 })], []), book({ startPage: 50 })), 50);

  d = mk([book()], [['a', '2026-12-07', 300], ['a', '2026-12-09', 340]]);
  d = L.upsertEntry(d, 'a', '2026-12-08', 310);
  assert.deepEqual(L.bookLog(d, d.books[0]).slice(1), [
    { date: '2026-12-08', page: 310, read: 10 },
    { date: '2026-12-09', page: 340, read: 30 },
  ]);
});

test('pages per day sum across books, whatever their status', () => {
  const d = mk([book(), book({ id: 'b', status: 'abandoned' })], [['a', T, 10], ['b', T, 14]]);
  assert.equal(L.pagesByDay(d)[T], 24);
});

test('saving twice for the same book and date overwrites', () => {
  let d = mk([book()], [['a', T, 324]]);
  d = L.upsertEntry(d, 'a', T, 340);
  assert.deepEqual(d.entries, [{ bookId: 'a', date: T, page: 340 }]);
  assert.equal(L.currentPage(d, d.books[0]), 340);
});

test('page validation', () => {
  const b = book();
  const d = mk([b], [['a', '2026-12-07', 300], ['a', '2026-12-09', 340]]);
  assert.match(L.validatePage(d, b, T, 290, T), /between 340 and 662/); // goes backwards
  assert.match(L.validatePage(d, b, T, 700, T), /between 340 and 662/); // beyond total
  assert.equal(L.validatePage(d, b, '2026-12-08', 310, T), null); // valid backfill
  assert.match(L.validatePage(d, b, '2026-12-08', 350, T), /between 300 and 340/); // above next entry
  assert.equal(L.validatePage(d, b, T, 340, T), null); // same page is allowed
  assert.equal(L.validatePage(d, b, T, 662, T), null);
  assert.match(L.validatePage(d, b, T, 341.5, T), /whole/);
  assert.match(L.validatePage(d, b, T, NaN, T), /whole/);
  assert.match(L.validatePage(d, b, '2026-12-11', 350, T), /earlier date/); // future
  assert.match(L.validatePage(mk([book({ startPage: 50 })], []), book({ startPage: 50 }), T, 40, T), /between 50 and 662/);
});

test('current streak', () => {
  assert.deepEqual(L.currentStreak(run(T, 5), T), { count: 5, nudge: false }); // logged today
  assert.deepEqual(L.currentStreak(run('2026-12-09', 4), T), { count: 4, nudge: false }); // logged yesterday
  const morning = run('2026-12-08', 12); // ends the day before yesterday
  assert.deepEqual(L.currentStreak(morning, T), { count: 12, nudge: true });
  assert.deepEqual(L.currentStreak({ ...morning, '2026-12-09': 20 }, T), { count: 13, nudge: false }); // backfilled
  assert.deepEqual(L.currentStreak({ ...morning, [T]: 20 }, T), { count: 1, nudge: false }); // skipped yesterday
  assert.deepEqual(L.currentStreak(run('2026-12-07', 9), T), { count: 0, nudge: false }); // lost
  assert.deepEqual(L.currentStreak({}, T), { count: 0, nudge: false });
});

test('zero-page days do not count; any book keeps the day', () => {
  const d = mk([book(), book({ id: 'b' })], [['a', '2026-12-09', 10], ['a', T, 10], ['b', T, 5]]);
  const days = L.pagesByDay(d);
  assert.equal(days[T], 5); // book a repeated its page, book b moved
  assert.deepEqual(L.currentStreak(days, T), { count: 2, nudge: false });
  assert.deepEqual(L.currentStreak({ '2026-12-09': 10, [T]: 0 }, T), { count: 1, nudge: false });
});

test('longest streak ignores the grace window', () => {
  const days = { ...run('2026-06-20', 20), ...run(T, 5) };
  assert.equal(L.longestStreak(days), 20);
  assert.equal(L.currentStreak(days, T).count, 5);
  assert.equal(L.longestStreak({}), 0);
  assert.equal(L.longestStreak({ ...run('2026-03-31', 3), ...run('2026-04-03', 3) }), 6); // across a month and DST
});

test('totals: week starts Monday', () => {
  const days = { '2026-12-06': 30, '2026-12-07': 20, '2026-11-30': 7, '2025-12-07': 100 };
  assert.deepEqual(L.totals(days, '2026-12-07'), { today: 20, week: 20, month: 50, year: 57, all: 157 });
});

test('last 30 days series includes today and empty days', () => {
  const s = L.lastDays({ '2026-12-09': 24 }, T);
  assert.equal(s.length, 30);
  assert.deepEqual(s.at(-1), { date: T, pages: 0 });
  assert.deepEqual(s.at(-2), { date: '2026-12-09', pages: 24 });
  assert.equal(s[0].date, '2026-11-11');
});

test('book validation', () => {
  assert.equal(L.validateBook({ title: 'Dune', totalPages: 612 }), null);
  assert.equal(L.validateBook({ title: 'Dune', totalPages: 612, startPage: 120 }), null);
  assert.match(L.validateBook({ title: '  ', totalPages: 612 }), /title/);
  assert.match(L.validateBook({ title: 'Dune', totalPages: NaN }), /total/);
  assert.match(L.validateBook({ title: 'Dune', totalPages: 0 }), /total/);
  assert.match(L.validateBook({ title: 'Dune', totalPages: 100, startPage: 101 }), /between 0/);
  assert.match(L.validateBook({ title: 'Dune', totalPages: 300 }, 340), /below page 340/);
});

test('reading books: most recently logged first', () => {
  const d = mk(
    [book(), book({ id: 'b' }), book({ id: 'c', status: 'finished', finishedOn: T }), book({ id: 'n', createdOn: '2026-12-01' })],
    [['a', '2026-12-08', 10], ['b', '2026-12-09', 10], ['c', T, 662]],
  );
  assert.deepEqual(L.readingBooks(d).map((b) => b.id), ['b', 'a', 'n']);
});

test('shelf: grouped by year, newest first, with days taken', () => {
  const fin = (id, finishedOn) => book({ id, status: 'finished', finishedOn });
  const d = mk(
    [fin('mar', '2026-03-10'), fin('dec25', '2025-12-20'), fin('nov', '2026-11-05'), book({ id: 'r' }), book({ id: 'x', status: 'abandoned' })],
    [['mar', '2026-03-01', 100], ['mar', '2026-03-10', 662]],
  );
  const s = L.shelf(d);
  assert.deepEqual(s.map((g) => [g.year, g.books.map((x) => x.book.id)]), [['2026', ['nov', 'mar']], ['2025', ['dec25']]]);
  assert.deepEqual([s[0].books[1].startedOn, s[0].books[1].days], ['2026-03-01', 10]);
});

test('import validation', () => {
  const good = mk([book(), book({ id: 'f', status: 'finished', finishedOn: T, rating: 4 })], [['a', T, 10], ['f', T, 662]]);
  assert.equal(L.validateBlob(good), null);
  assert.equal(L.validateBlob(JSON.parse(JSON.stringify(good))), null);
  assert.equal(L.validateBlob({ version: 1, books: [], entries: [] }), null);
  assert.match(L.validateBlob({ ...good, version: 2 }), /version/);
  assert.match(L.validateBlob(null), /version/);
  assert.match(L.validateBlob([]), /version/);
  assert.match(L.validateBlob({ version: 1, books: [] }), /missing/);
  assert.match(L.validateBlob(mk([{ id: 'a', title: 'A' }], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book({ status: 'lost' })], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book({ status: 'finished' })], [])), /invalid book/); // finished without date
  assert.match(L.validateBlob(mk([book({ rating: 6 })], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book(), book()], [])), /invalid book/); // duplicate id
  assert.match(L.validateBlob(mk([book()], [['zzz', T, 10]])), /invalid entry/); // unknown book
  assert.match(L.validateBlob(mk([book()], [['a', 'yesterday', 10]])), /invalid entry/);
  assert.match(L.validateBlob(mk([book()], [['a', T, 700]])), /invalid entry/);
  assert.match(L.validateBlob(mk([book()], [['a', T, 10], ['a', T, 20]])), /invalid entry/); // duplicate day
  assert.match(L.validateBlob(mk([book()], [['a', '2026-12-09', 50], ['a', T, 10]])), /backwards/);
});

test('days read this year: counting days only, current year, never resets', () => {
  const days = { '2025-12-31': 10, '2026-01-01': 5, '2026-06-01': 0, '2026-12-09': 20, '2026-12-11': 3 };
  assert.equal(L.daysReadInYear(days, T), 2); // ignores 2025, the zero day and the future
  assert.equal(L.daysReadInYear({ ...days, [T]: 4 }, T), 3);
  assert.equal(L.currentStreak({ '2026-01-01': 5 }, T).count, 0); // streak gone, count stays
  assert.equal(L.daysReadInYear({ '2026-01-01': 5 }, T), 1);
});

test('weekly totals: 12 Monday weeks ending with this week', () => {
  const w = L.weeklyTotals({ '2026-12-07': 20, '2026-12-06': 30, '2026-09-14': 9, '2026-09-13': 99 }, T);
  assert.equal(w.length, 12);
  assert.deepEqual(w.at(-1), { from: '2026-12-07', pages: 20 });
  assert.deepEqual(w.at(-2), { from: '2026-11-30', pages: 30 }); // Sunday belongs to the week before
  assert.deepEqual(w[0], { from: '2026-09-21', pages: 0 });
  assert.equal(L.weeklyTotals({ '2026-09-21': 9 }, T)[0].pages, 9);
});

test('month days: whole month, future marked, weekday of the 1st', () => {
  const m = L.monthDays({ '2026-12-01': 5, '2026-12-03': 2, '2026-11-30': 9 }, '2026-12-04');
  assert.equal(m.length, 31);
  assert.deepEqual(m[0], { date: '2026-12-01', pages: 5, future: false });
  assert.equal(m.filter((x) => x.pages > 0 && !x.future).length, 2); // "2 of 4 days"
  assert.equal(m[4].future, true);
  assert.equal(L.weekdayIndex('2026-12-01'), 1); // Tuesday
  assert.equal(L.weekdayIndex('2026-12-07'), 0); // Monday
  assert.equal(L.monthDays({}, '2026-02-10').length, 28);
  // another month: a past month has no future days, a later one is all future
  const nov = L.monthDays({ '2026-11-30': 9 }, '2026-12-04', '2026-11');
  assert.deepEqual([nov.length, nov.at(-1).pages, nov.some((x) => x.future)], [30, 9, false]);
  assert.equal(L.monthDays({}, '2026-12-04', '2027-01').every((x) => x.future), true);
  assert.deepEqual([L.addMonths('2026-12', 1), L.addMonths('2026-01', -1), L.addMonths('2026-05', -17)], ['2027-01', '2025-12', '2024-12']);
});

test('pace and estimated finish over 14 days', () => {
  // 204 left, 350 pages read in the book over the last 14 days on 1 Dec -> 25 a day -> 9 days -> 10 Dec
  const b = book({ totalPages: 662, startPage: 108 });
  const d = mk([b], [['a', '2026-11-10', 108 + 0], ['a', '2026-11-18', 200], ['a', '2026-11-25', 350], ['a', '2026-12-01', 458]]);
  // 18 Nov is the first day in the window (1 Dec - 13): 200 - 108 = 92, then 150, then 108 -> 350
  assert.equal(L.pace(d, b, '2026-12-01'), 25);
  assert.deepEqual(L.estimatedFinish(d, b, '2026-12-01'), { days: 9, date: '2026-12-10' });
  const stale = mk([b], [['a', '2026-10-01', 300]]);
  assert.equal(L.estimatedFinish(stale, b, '2026-12-01'), null);
  assert.equal(L.estimatedFinish(mk([b], [['a', '2026-12-01', 662]]), b, '2026-12-01'), null); // nothing left
  // too few reading days in the window: 2 days, even at a fast pace
  assert.equal(L.estimatedFinish(mk([b], [['a', '2026-11-30', 300], ['a', '2026-12-01', 400]]), b, '2026-12-01'), null);
  // too far away: 3 reading days, 20 pages in 14 days, 652 left -> 457 days
  const slow = book({ totalPages: 672 });
  assert.equal(L.estimatedFinish(mk([slow], [['a', '2026-11-20', 5], ['a', '2026-11-25', 12], ['a', '2026-12-01', 20]]), slow, '2026-12-01'), null);
});

test('finish stats for the recap', () => {
  const b = book({ id: 'w', totalPages: 662 });
  const finish = '2026-11-30', first = L.addDays(finish, -18); // 19 days
  const entries = [];
  let page = 0;
  for (let i = 0; i <= 18; i++) {
    if (i === 5 || i === 11) continue; // 17 reading days
    page = i === 18 ? 662 : page + (i === 7 ? 58 : 36);
    entries.push(['w', L.addDays(first, i), page]);
  }
  const other = book({ id: 'o', status: 'finished', finishedOn: '2026-03-01' });
  const s = L.finishStats(mk([b, other], entries), b, finish);
  assert.deepEqual([s.startedOn, s.days, s.pages, s.perDay, s.readingDays, s.nth], [first, 19, 662, 35, 17, 2]);
  assert.equal(s.best.read, Math.max(58, 662 - (page = entries.at(-2)[2])));
  assert.equal(L.finishStats(mk([b], []), b, '2026-01-01').days, 1); // finished with no entries
});

test('year summary for the shelf', () => {
  const fin = (id, finishedOn, rating, totalPages) => book({ id, status: 'finished', finishedOn, rating, totalPages });
  const d = mk([fin('x', '2026-03-01', 4, 400), fin('y', '2026-11-01', 5, 500), fin('z', '2025-12-01', 2, 100), fin('n', '2026-05-01', null, 50)], []);
  assert.deepEqual(L.yearSummary(d, '2026'), { count: 3, pages: 950, rating: 4.5 });
  assert.deepEqual(L.yearSummary(d, '2024'), { count: 0, pages: 0, rating: null });
});

test('cover colour is stable per title', () => {
  assert.equal(L.coverColor('Piranesi'), L.coverColor('Piranesi'));
  assert.match(L.coverColor('Piranesi'), /^#[0-9a-f]{6}$/);
  assert.ok(new Set(['A', 'B', 'C', 'Dune', 'Piranesi', 'Klara'].map(L.coverColor)).size > 1);
});

test('log several books at once: all or nothing', () => {
  const a = book(), b2 = book({ id: 'b', totalPages: 300 });
  const d = mk([a, b2], [['a', '2026-12-08', 458], ['b', '2026-12-08', 96]]);
  assert.equal(L.prefillPage(d, a, '2026-12-09'), 458);
  assert.equal(L.prefillPage(d, a, '2026-12-08'), 458); // that day's own entry
  const ok = L.applyLog(d, '2026-12-09', { a: 482, b: 96 }, T); // b unchanged
  assert.deepEqual(ok.changed, ['a']);
  assert.deepEqual(ok.data.entries.filter((e) => e.date === '2026-12-09'), [{ bookId: 'a', date: '2026-12-09', page: 482 }]);
  const two = L.applyLog(d, '2026-12-09', { a: 482, b: 120 }, T);
  assert.deepEqual(two.changed.sort(), ['a', 'b']);
  const bad = L.applyLog(d, '2026-12-09', { a: 482, b: 400 }, T);
  assert.equal(bad.data, undefined);
  assert.match(bad.errors.b, /between 96 and 300/);
  assert.equal(L.applyLog(d, '2026-12-09', { a: NaN }, T).errors.a, 'Enter a whole page number.');
  assert.deepEqual(L.applyLog(d, '2026-12-09', {}, T).changed, []);
});

test('backup reminder', () => {
  const week = run(T, 7), three = run(T, 3);
  assert.deepEqual(L.backupDue(L.addDays(T, -34), week, T), { due: true, days: 34 });
  assert.deepEqual(L.backupDue(L.addDays(T, -30), week, T), { due: false, days: 30 });
  assert.deepEqual(L.backupDue(null, three, T), { due: false, days: null }); // first week: quiet
  assert.deepEqual(L.backupDue(null, week, T), { due: true, days: null });
  assert.deepEqual(L.backupDue(T, week, T), { due: false, days: 0 });
});

test('milestones: thresholds, crossing, no repeat', () => {
  // 30-day streak, 2150 pages, 10 books finished this year
  const books = [book({ totalPages: 5000 }), ...Array.from({ length: 10 }, (_, i) => book({ id: 'f' + i, status: 'finished', finishedOn: '2026-03-0' + (i % 9 + 1) }))];
  const entries = Array.from({ length: 30 }, (_, i) => ['a', L.addDays(T, i - 29), i === 29 ? 2150 : 70 * (i + 1)]);
  const m = L.milestones(mk(books, entries), T);
  assert.deepEqual([...m].sort(), ['books:2026:10', 'pages:1000', 'pages:2000', 'streak:30', 'streak:7']);
  assert.equal(L.crossed(new Set(), m), 'books:2026:10'); // books outrank streaks and pages
  assert.equal(L.crossed(new Set(['books:2026:10']), m), 'streak:30');
  // seventh day: a 6-day streak ending yesterday, then today
  const six = mk([book()], Array.from({ length: 6 }, (_, i) => ['a', L.addDays(T, i - 6), 10 * (i + 1)]));
  const seven = L.upsertEntry(six, 'a', T, 70);
  assert.equal(L.crossed(L.milestones(six, T), L.milestones(seven, T)), 'streak:7');
  // backfill: six days before yesterday, then yesterday
  const gap = mk([book()], Array.from({ length: 6 }, (_, i) => ['a', L.addDays(T, i - 7), 10 * (i + 1)]));
  assert.equal(L.crossed(L.milestones(gap, T), L.milestones(L.upsertEntry(gap, 'a', L.addDays(T, -1), 70), T)), 'streak:7');
  // no repeat: more pages the same day
  assert.equal(L.crossed(L.milestones(seven, T), L.milestones(L.upsertEntry(seven, 'a', T, 80), T)), null);
});
