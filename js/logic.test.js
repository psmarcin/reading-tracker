import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from './logic.js';
import { CHANGES } from './changes.js';

const book = (over = {}) => L.newBook({ id: 'a', title: 'A', totalPages: 662, createdOn: '2026-01-01', ...over });
const mk = (books, entries, settings = L.defaultSettings()) => ({ version: 2, settings, books, entries: entries.map(([bookId, date, page, minutes = null]) => ({ bookId, date, page, minutes })) });
// n consecutive goal-met days ending on `end` (the map dayProgress returns)
const run = (end, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [L.addDays(end, -i), 1]));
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
  assert.equal(L.preselectDate(T, 8, true), T); // yesterday already logged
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
  d = L.editEntry(d, 'a', '2026-12-08', 310);
  assert.deepEqual(L.bookLog(d, d.books[0]).slice(1), [
    { date: '2026-12-08', page: 310, read: 10, minutes: null },
    { date: '2026-12-09', page: 340, read: 30, minutes: null },
  ]);
});

test('Audiobooks are not pages: page totals skip them, countedOn splits them', () => {
  const d = mk([book(), book({ id: 'u', format: 'audio', totalPages: 600 })], [['a', T, 20], ['u', T, 30]]);
  assert.equal(L.pagesByDay(d)[T], 20);
  assert.deepEqual(L.countedOn(d, T), { pages: 20, audioMinutes: 30 });
  assert.deepEqual(L.countedOn(d, '2026-01-01'), { pages: 0, audioMinutes: 0 });
  d.entries.find((e) => e.bookId === 'u').minutes = 20; // time spent wins over the position change
  assert.equal(L.countedOn(d, T).audioMinutes, 20);
});

test('pages per day sum across books, whatever their status', () => {
  const d = mk([book(), book({ id: 'b', status: 'dnf' })], [['a', T, 10], ['b', T, 14]]);
  assert.equal(L.pagesByDay(d)[T], 24);
});

test('saving twice for the same book and date merges: latest page, minutes added', () => {
  let d = mk([book()], [['a', T, 324, 20]]);
  d = L.logEntry(d, 'a', T, 340, 15);
  assert.deepEqual(d.entries, [{ bookId: 'a', date: T, page: 340, minutes: 35 }]);
  assert.equal(L.currentPage(d, d.books[0]), 340);
  assert.equal(L.logEntry(mk([book()], [['a', T, 324]]), 'a', T, 330, 12).entries[0].minutes, 12); // null + n = n
  assert.equal(L.logEntry(mk([book()], [['a', T, 324, 20]]), 'a', T, 330).entries[0].minutes, 20); // n + null = n
  assert.equal(L.logEntry(mk([book()], []), 'a', T, 330).entries[0].minutes, null);
  assert.equal(L.logEntry(mk([book()], [['a', '2026-12-09', 300]]), 'a', T, 330, 5).entries.length, 2); // another day: new entry
  // editing sets both, exactly as given
  const e = L.editEntry(d, 'a', T, 335, null);
  assert.deepEqual(e.entries, [{ bookId: 'a', date: T, page: 335, minutes: null }]);
  assert.equal(L.editEntry(d, 'a', T, 335, 8).entries[0].minutes, 8);
});

// --- the brief's test scenarios ---

test('scenario: edit a middle entry', () => {
  const d = mk([book()], [['a', '2026-12-07', 100], ['a', '2026-12-08', 120], ['a', '2026-12-09', 130]]);
  assert.equal(L.validatePage(d, d.books[0], '2026-12-08', 115, T), null);
  const e = L.editEntry(d, 'a', '2026-12-08', 115);
  assert.deepEqual(L.bookLog(e, e.books[0]).map((r) => r.read), [100, 15, 15]);
  assert.equal(L.currentPage(e, e.books[0]), 130);
});

test('scenario: delete the first entry', () => {
  const d = mk([book()], [['a', '2026-12-07', 100], ['a', '2026-12-08', 120], ['a', '2026-12-09', 130]]);
  const e = L.deleteEntry(d, 'a', '2026-12-07');
  // the next entry now counts from the start page, and becomes the first entry (skipped for pace)
  assert.deepEqual(L.bookLog(e, e.books[0]).map((r) => [r.date, r.read]), [['2026-12-08', 120], ['2026-12-09', 10]]);
  assert.equal(L.currentPage(e, e.books[0]), 130);
  assert.equal(L.pace(e, e.books[0], '2026-12-09', 3), 65); // the first entry stays in until there are two later reading days
});

test('scenario: backfill between two entries', () => {
  const d = mk([book()], [['a', '2026-12-07', 300], ['a', '2026-12-09', 340]]);
  assert.match(L.validatePage(d, d.books[0], '2026-12-08', 350, T), /between 300 and 340/);
  assert.equal(L.validatePage(d, d.books[0], '2026-12-08', 320, T), null);
  const e = L.logEntry(d, 'a', '2026-12-08', 320, 25);
  assert.deepEqual(L.bookLog(e, e.books[0]).map((r) => [r.date, r.read, r.minutes]), [['2026-12-07', 300, null], ['2026-12-08', 20, 25], ['2026-12-09', 20, null]]);
  assert.equal(L.currentPage(e, e.books[0]), 340);
});

test('scenario: changing the goal after met days leaves the streak alone', () => {
  const d = mk([book()], [['a', '2026-12-03', 100], ['a', '2026-12-04', 112], ['a', '2026-12-05', 124]]); // 12 pages a day, goal 10
  const raised = { ...d, settings: L.setGoal(d.settings, T, 20, 20) };
  const p = L.dayProgress(raised);
  assert.equal(p['2026-12-04'], 1.2);
  assert.equal(L.currentStreak(L.dayProgress(d), '2026-12-05').count, L.currentStreak(p, '2026-12-05').count);
  assert.equal(L.currentStreak(p, '2026-12-05').count, 3);
  const today = L.logEntry(raised, 'a', T, 136); // 12 pages under the new 20-page goal
  assert.equal(L.dayProgress(today)[T], 0.6);
  assert.equal(L.longestStreak(L.dayProgress(today)), 3);
  assert.deepEqual(L.goalOn(raised.settings, '2026-12-09'), { from: null, pages: 10, minutes: 10 });
  assert.deepEqual(L.goalOn(raised.settings, T), { from: T, pages: 20, minutes: 20 });
  assert.equal(L.setGoal(raised.settings, T, 15, 15).goals.length, 2); // same day: replaced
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
  assert.deepEqual(L.currentStreak({ ...morning, '2026-12-09': 2 }, T), { count: 13, nudge: false }); // backfilled
  assert.deepEqual(L.currentStreak({ ...morning, [T]: 2 }, T), { count: 1, nudge: false }); // skipped yesterday
  assert.deepEqual(L.currentStreak({ ...morning, [T]: 0.9 }, T), { count: 12, nudge: true }); // below the goal
  assert.deepEqual(L.currentStreak(run('2026-12-07', 9), T), { count: 0, nudge: false }); // lost
  assert.deepEqual(L.currentStreak({}, T), { count: 0, nudge: false });
});

test('goal-met days count: any book keeps the day, zero-page and below-goal days do not', () => {
  const d = mk([book(), book({ id: 'b' }), book({ id: 'c' })], [['a', '2026-12-09', 10], ['a', T, 10], ['b', T, 5], ['c', '2026-12-09', 5, 5]]);
  const days = L.dayProgress(d);
  assert.equal(days[T], 0.5); // book a repeated its page, book b moved 5
  assert.equal(days['2026-12-09'], 1.5); // 10 pages in a, 5 pages in 5 minutes in c (50%): two books keep the day
  assert.deepEqual(L.currentStreak(days, T), { count: 1, nudge: false });
  assert.equal(L.daysReadInYear(days, T), 1);
  const one = L.dayProgress(mk([book()], [['a', T, 10]]));
  assert.deepEqual(L.currentStreak(one, T), { count: 1, nudge: false }); // 10 pages exactly is the goal
  assert.deepEqual(L.currentStreak(L.dayProgress(mk([book()], [['a', '2026-12-09', 10], ['a', T, 10]])), T), { count: 1, nudge: false }); // zero-page entry
  assert.deepEqual(L.currentStreak(L.dayProgress(mk([book()], [['a', T, 5, 5]])), T), { count: 0, nudge: false }); // 5 pages in 5 minutes: 50%
});

test('daily goal: entry and day progress, the four brief examples', () => {
  const g = { pages: 10, minutes: 10 }, b = book(), au = book({ id: 'u', format: 'audio', totalPages: 600 });
  assert.equal(L.entryProgress({ minutes: 10 }, 2, b, g), 1); // 2 pages in 10 min
  assert.equal(L.entryProgress({ minutes: 3 }, 10, b, g), 1); // 10 pages in 3 min
  assert.equal(L.entryProgress({ minutes: 5 }, 5, b, g), 0.5); // 5 pages in 5 min
  assert.equal(L.entryProgress({ minutes: null }, 4, b, g), 0.4);
  // audiobook: minutes only; the change in position when minutes are empty
  assert.equal(L.entryProgress({ minutes: null }, 25, au, g), 2.5); // 2h00 -> 2h25
  assert.equal(L.entryProgress({ minutes: 5 }, 25, au, g), 0.5);
  assert.equal(L.entryProgress({ minutes: 0 }, 25, au, g), 0);
  // 6 pages of a paper book + 5 audio minutes in one day = 110%
  const d = mk([b, au], [['a', T, 6], ['u', T, 5]]);
  const day = L.dayProgress(d)[T];
  assert.ok(Math.abs(day - 1.1) < 1e-9 && L.isMet(day));
  assert.ok(L.isMet(0.1 + 0.2 + 0.7)); // float noise
  assert.ok(!L.isMet(0.99));
  // minutes count for any book, any status
  const dnf = mk([book({ status: 'dnf' })], [['a', T, 2, 10]]);
  assert.equal(L.dayProgress(dnf)[T], 1);
  // the default goal
  assert.deepEqual(L.defaultSettings().goals, [{ from: null, pages: 10, minutes: 10 }]);
});

test('longest streak ignores the grace window', () => {
  const days = { ...run('2026-06-20', 20), ...run(T, 5) };
  assert.equal(L.longestStreak(days), 20);
  assert.equal(L.currentStreak(days, T).count, 5);
  assert.equal(L.longestStreak({}), 0);
  assert.equal(L.longestStreak({ ...run('2026-03-31', 3), ...run('2026-04-03', 3) }), 6); // across a month and DST
  assert.equal(L.longestStreak({ ...run('2026-06-20', 3), '2026-06-17': 0.9 }), 3); // below the goal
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

test('book form validation: author, format, duration', () => {
  const ok = { title: 'Dune', author: 'Frank Herbert', format: 'paper', totalPages: 612 };
  assert.equal(L.validateBook(ok, 0, true), null);
  assert.match(L.validateBook({ ...ok, author: '  ' }, 0, true), /author/);
  assert.equal(L.validateBook({ ...ok, author: '' }), null); // old data without an author stays valid
  assert.equal(L.validateBook({ ...ok, format: 'audio', totalPages: 970 }, 0, true), null); // 16 h 10 min
  assert.match(L.validateBook({ ...ok, format: 'audio', totalPages: 0 }, 0, true), /duration/);
  assert.match(L.validateBook({ ...ok, format: 'audio', totalPages: 600, startPage: 601 }, 0, true), /position/);
  assert.match(L.validateBook({ ...ok, format: 'audio', totalPages: 300 }, 340, true), /below 5 h 40 min/);
  assert.match(L.validateBook({ ...ok, totalPages: 300 }, 340, true), /below page 340/);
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
    [fin('mar', '2026-03-10'), fin('dec25', '2025-12-20'), fin('nov', '2026-11-05'), book({ id: 'r' }), book({ id: 'x', status: 'dnf' })],
    [['mar', '2026-03-01', 100], ['mar', '2026-03-10', 662]],
  );
  const s = L.shelf(d);
  assert.deepEqual(s.map((g) => [g.year, g.books.map((x) => x.book.id)]), [['2026', ['nov', 'mar']], ['2025', ['dec25']]]);
  assert.deepEqual([s[0].books[1].startedOn, s[0].books[1].days], ['2026-03-01', 10]);
});

test('theme setting', () => {
  const good = mk([], []);
  assert.equal(L.themeOf(good.settings), 'system'); // no value stored means System
  assert.equal(L.validateBlob(good), null); // an export without a theme still imports
  for (const theme of ['system', 'light', 'dark']) assert.equal(L.validateBlob({ ...good, settings: { ...good.settings, theme } }), null);
  assert.equal(L.themeOf({ ...good.settings, theme: 'dark' }), 'dark');
  for (const theme of ['auto', '', null, 5]) assert.match(L.validateBlob({ ...good, settings: { ...good.settings, theme } }), /settings/);
});

test('import validation', () => {
  const good = mk([book(), book({ id: 'f', status: 'finished', finishedOn: T, rating: 4 })], [['a', T, 10], ['f', T, 662]]);
  assert.equal(L.validateBlob(good), null);
  assert.equal(L.validateBlob(JSON.parse(JSON.stringify(good))), null);
  assert.equal(L.validateBlob(L.emptyData()), null);
  assert.equal(L.validateBlob(mk([book({ format: 'audio', rating: 3.75, series: { name: 'S', no: 2 }, cover: 'x.jpg', statusLog: [{ status: 'paused', on: T, until: T }] })], [['a', T, 10, 12]])), null);
  // old versions are never converted
  assert.match(L.validateBlob({ version: 1, books: [], entries: [] }), /wrong version/);
  assert.match(L.validateBlob({ ...good, version: 1 }), /wrong version/);
  assert.match(L.validateBlob({ ...good, version: 3 }), /wrong version/);
  assert.match(L.validateBlob(null), /version/);
  assert.match(L.validateBlob([]), /version/);
  assert.match(L.validateBlob({ version: 2, settings: L.defaultSettings(), books: [] }), /missing/);
  assert.match(L.validateBlob({ ...good, settings: undefined }), /settings/);
  assert.match(L.validateBlob({ ...good, settings: { ...good.settings, goals: [{ from: T, pages: 10, minutes: 10 }] } }), /settings/); // first goal needs from: null
  assert.match(L.validateBlob({ ...good, settings: { ...good.settings, goals: [{ from: null, pages: 0, minutes: 10 }] } }), /settings/);
  assert.match(L.validateBlob({ ...good, settings: { ...good.settings, shortcuts: { book: [10] } } }), /settings/);
  const goals = (...g) => ({ ...good, settings: { ...good.settings, goals: g } });
  assert.equal(L.validateBlob(goals({ from: null, pages: 10, minutes: 10 }, { from: '2026-12-01', pages: 20, minutes: 15 })), null);
  assert.match(L.validateBlob(goals({ from: null, pages: 10, minutes: 10 }, { from: '2026-12-05', pages: 20, minutes: 15 }, { from: '2026-12-01', pages: 5, minutes: 5 })), /settings/); // out of order
  assert.match(L.validateBlob(mk([book({ format: 'vinyl' })], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book({ status: 'abandoned' })], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book({ rating: 4.1 })], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book({ rating: 0 })], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book({ author: 5 })], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book({ pausedUntil: 'soon' })], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book({ series: { name: '' } })], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book({ statusLog: [{ status: 'x', on: T }] })], [])), /invalid book/);
  assert.match(L.validateBlob(mk([{ ...book(), statusLog: undefined }], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book()], [['a', T, 10, -1]])), /invalid entry/);
  assert.match(L.validateBlob(mk([book()], [['a', T, 10, 1.5]])), /invalid entry/);
  assert.match(L.validateBlob({ ...mk([book()], []), entries: [{ bookId: 'a', date: T, page: 10 }] }), /invalid entry/); // minutes missing
  assert.match(L.validateBlob(mk([{ id: 'a', title: 'A' }], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book({ status: 'lost' })], [])), /invalid book/);
  assert.match(L.validateBlob(mk([book({ status: 'finished' })], [])), /invalid book/); // finished without date
  assert.match(L.validateBlob(mk([book({ rating: 6 })], [])), /invalid book/);
  assert.match(L.validateBlob(mk([{ id: 'a', title: 'A', totalPages: 5, startPage: 0, status: 'reading', finishedOn: null, rating: null, createdOn: T }], [])), /invalid book/); // v1 book shape
  assert.match(L.validateBlob(mk([book(), book()], [])), /invalid book/); // duplicate id
  assert.match(L.validateBlob(mk([book()], [['zzz', T, 10]])), /invalid entry/); // unknown book
  assert.match(L.validateBlob(mk([book()], [['a', 'yesterday', 10]])), /invalid entry/);
  assert.match(L.validateBlob(mk([book()], [['a', T, 700]])), /invalid entry/);
  assert.match(L.validateBlob(mk([book()], [['a', T, 10], ['a', T, 20]])), /invalid entry/); // duplicate day
  assert.match(L.validateBlob(mk([book()], [['a', '2026-12-09', 50], ['a', T, 10]])), /backwards/);
});

test('days read this year: counting days only, current year, never resets', () => {
  const days = { '2025-12-31': 1, '2026-01-01': 1, '2026-06-01': 0, '2026-12-09': 2, '2026-12-11': 1, '2026-12-08': 0.9 };
  assert.equal(L.daysReadInYear(days, T), 2); // ignores 2025, the zero day, the below-goal day and the future
  assert.equal(L.daysReadInYear({ ...days, [T]: 1 }, T), 3);
  assert.equal(L.currentStreak({ '2026-01-01': 1 }, T).count, 0); // streak gone, count stays
  assert.equal(L.daysReadInYear({ '2026-01-01': 1 }, T), 1);
  // 287 goal-met days and a broken streak
  const many = Object.fromEntries(Array.from({ length: 287 }, (_, i) => [L.addDays('2026-01-01', i), 1]));
  assert.equal(L.daysReadInYear(many, '2026-12-31'), 287);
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
  // one later reading day: the first entry still counts, 292 pages over 2 days, 262 left
  assert.equal(L.estimatedFinish(mk([b], [['a', '2026-11-30', 300], ['a', '2026-12-01', 400]]), b, '2026-12-01').days, 2);
  // too far away: 15 pages in the 11 days after the first entry, 652 left -> 479 days
  const slow = book({ totalPages: 672 });
  assert.equal(L.estimatedFinish(mk([slow], [['a', '2026-11-20', 5], ['a', '2026-11-25', 12], ['a', '2026-12-01', 20]]), slow, '2026-12-01'), null);
});

test('pace and estimates skip each book\'s first entry; minutes per unit', () => {
  const b = book({ totalPages: 662 });
  // first entry (300 pages, a catch-up) is inside the window but does not count
  const d = mk([b], [['a', '2026-11-29', 300, 60], ['a', '2026-11-30', 320, 30], ['a', '2026-12-01', 340, 40], ['a', '2026-12-02', 360, null]], L.defaultSettings());
  assert.equal(L.pace(d, b, '2026-12-02', 5), 60 / 3);
  assert.deepEqual(L.estimatedFinish(d, b, '2026-12-02', 5), { days: 16, date: '2026-12-18' }); // 302 left at 20 a day
  assert.equal(L.minutesPerUnit(d, b), 70 / 40);
  assert.equal(L.minutesPerUnit(mk([b], [['a', T, 100, 30]]), b), null); // only a first entry
  assert.equal(L.minutesPerUnit(mk([b], [['a', '2026-12-08', 100], ['a', T, 120]]), b), null); // no minutes
  const four = mk([b], [['a', '2026-11-29', 300], ['a', '2026-11-30', 320], ['a', '2026-12-01', 340], ['a', '2026-12-02', 360], ['a', '2026-12-03', 380]]);
  assert.deepEqual(L.estimatedFinish(four, b, '2026-12-03', 5), { days: 15, date: '2026-12-18' }); // 282 left at 20 a day
});

test('estimate counts only the days the book has been read', () => {
  const b = book({ totalPages: 400 });
  const days = (rows, today) => L.estimatedFinish(mk([b], rows.map(([d, p]) => ['a', d, p])), b, today)?.days ?? null;
  const four = [['2026-12-18', 60], ['2026-12-19', 120], ['2026-12-20', 180], ['2026-12-21', 250]];
  assert.equal(days([], '2026-12-18'), null);
  assert.equal(days(four.slice(0, 1), '2026-12-18'), 6); // from the first log
  assert.equal(days(four.slice(0, 1), '2026-12-20'), 12); // still only that log: 60 pages over 2 days, today not counted yet
  assert.equal(days(four, '2026-12-21'), 3); // not 12
  assert.equal(days(four, '2026-12-22'), 3); // the next morning
  assert.equal(days(four, '2026-12-24'), 4); // two days without reading: 190 pages over 5 days
  // a short second session does not hide the estimate (60 then 11 minutes of 767)
  const au = book({ format: 'audio', totalPages: 767 });
  assert.equal(L.estimatedFinish(mk([au], [['a', '2026-12-21', 60], ['a', '2026-12-22', 71]]), au, '2026-12-22').days, 20);
  // a catch-up first log counts only until there are two later reading days
  assert.equal(days([['2026-12-20', 300]], '2026-12-20'), 1);
  assert.equal(days([['2026-12-20', 300], ['2026-12-21', 320]], '2026-12-21'), 1);
  assert.equal(days([['2026-12-20', 300], ['2026-12-21', 320], ['2026-12-22', 340]], '2026-12-22'), 3);
  assert.equal(days([['2026-12-01', 300]], '2026-12-20'), null); // nothing in the last 14 days
});

test('pauseEnd: a week, and a month clamped to the month end', () => {
  assert.equal(L.pauseEnd('2026-12-02', 'week'), '2026-12-09');
  assert.equal(L.pauseEnd('2026-12-28', 'week'), '2027-01-04');
  assert.equal(L.pauseEnd('2026-12-02', 'month'), '2027-01-02');
  assert.equal(L.pauseEnd('2027-01-31', 'month'), '2027-02-28');
  assert.equal(L.pauseEnd('2028-01-31', 'month'), '2028-02-29');
  assert.equal(L.pauseEnd('2026-03-31', 'month'), '2026-04-30');
  assert.equal(L.pauseEnd('2026-12-31', 'month'), '2027-01-31');
});

test('statuses: setStatus keeps a log, returnPaused brings books back', () => {
  const d = mk([book(), book({ id: 'b' }), book({ id: 'c' }), book({ id: 'd' })], []);
  let e = L.setStatus(d, 'a', 'paused', T, L.addDays(T, 7)); // a 1-week pause
  e = L.setStatus(e, 'b', 'paused', T); // indefinite
  e = L.setStatus(e, 'c', 'paused', T, L.addDays(T, 7));
  e = L.setStatus(e, 'd', 'dnf', T);
  assert.deepEqual(e.books[0].statusLog, [{ status: 'paused', on: T, until: L.addDays(T, 7) }]);
  assert.deepEqual([e.books[0].status, e.books[0].pausedUntil, e.books[1].pausedUntil, e.books[3].status], ['paused', L.addDays(T, 7), null, 'dnf']);
  assert.equal(L.validateBlob(e), null);
  const before = L.returnPaused(e, L.addDays(T, 6));
  assert.deepEqual(before.returned, []);
  assert.equal(before.data, e);
  const r = L.returnPaused(e, L.addDays(T, 7)); // after 7 days: several books together
  assert.deepEqual(r.returned, ['a', 'c']);
  assert.deepEqual(r.data.books.map((b) => b.status), ['reading', 'paused', 'reading', 'dnf']);
  assert.equal(r.data.books[0].pausedUntil, null);
  assert.deepEqual(r.data.books[0].statusLog.at(-1), { status: 'reading', on: L.addDays(T, 7) });
  assert.equal(L.validateBlob(r.data), null);
  assert.deepEqual(L.returnPaused(r.data, '2027-12-31').returned, []); // the indefinite pause never returns
  assert.equal(L.setStatus(d, 'a', 'finished', T).books[0].finishedOn, T);
  assert.equal(L.setStatus(L.setStatus(d, 'a', 'finished', T), 'a', 'reading', T).books[0].finishedOn, null);
});

test('pause until a date: tomorrow or later, returns on that day', () => {
  assert.equal(L.validatePauseDate(L.addDays(T, 1), T), null);
  assert.equal(L.validatePauseDate(L.addDays(T, 30), T), null);
  for (const bad of [T, L.addDays(T, -1), '', 'soon', null]) assert.match(L.validatePauseDate(bad, T), /tomorrow/);
  const e = L.setStatus(mk([book()], []), 'a', 'paused', T, L.addDays(T, 18));
  assert.equal(e.books[0].pausedUntil, L.addDays(T, 18));
  assert.deepEqual(L.returnPaused(e, L.addDays(T, 17)).returned, []);
  assert.deepEqual(L.returnPaused(e, L.addDays(T, 18)).returned, ['a']);
});

test('to read: valid in a blob, left out of reading and totals, Start sets reading and the start date', () => {
  const tr = book({ id: 't', status: 'toread', statusLog: [{ status: 'toread', on: T }] });
  const d = mk([book(), tr], [['a', T, 30]]);
  assert.equal(L.validateBlob(d), null);
  assert.equal(L.validateBlob(mk([tr], [])), null);
  assert.equal(d.version, 2);
  assert.deepEqual(L.readingBooks(d).map((b) => b.id), ['a']);
  assert.deepEqual(L.pagesByDay(d), { [T]: 30 });
  assert.equal(L.yearSummary(d, '2026').count, 0);
  assert.deepEqual(L.shelf(d), []);
  const s = L.setStatus(d, 't', 'reading', L.addDays(T, 2));
  assert.equal(s.books[1].status, 'reading');
  assert.equal(s.books[1].startedOn, L.addDays(T, 2));
  assert.deepEqual(s.books[1].statusLog.at(-1), { status: 'reading', on: L.addDays(T, 2) });
  assert.deepEqual(L.readingBooks(s).map((b) => b.id).sort(), ['a', 't']);
  assert.equal(L.validateBlob(s), null);
  // an existing start date is kept; resuming a paused book never sets one
  assert.equal(L.setStatus(mk([book({ id: 't', status: 'toread', startedOn: '2026-12-01' })], []), 't', 'reading', T).books[0].startedOn, '2026-12-01');
  assert.equal(L.setStatus(L.setStatus(mk([book()], [['a', T, 30]]), 'a', 'paused', T), 'a', 'reading', T).books[0].startedOn, null);
  assert.equal(L.returnPaused(mk([tr], []), '2030-01-01').returned.length, 0);
});

test('year summary: count and average rating to two decimals', () => {
  const fin = (id, finishedOn, rating) => book({ id, status: 'finished', finishedOn, rating });
  const d = mk([fin('x', '2026-03-01', 4), fin('y', '2026-11-01', 4.25), fin('z', '2026-12-01', 4.25), fin('o', '2025-12-01', 2), fin('n', '2026-05-01', null)], []);
  assert.deepEqual(L.yearSummary(d, '2026'), { count: 4, rating: 4.17 });
  assert.deepEqual(L.yearSummary(d, '2024'), { count: 0, rating: null });
});

test('year summary leaves reading figures to periodStats: audiobooks never become pages', () => {
  const d = mk([book({ id: 'p', status: 'finished', finishedOn: '2026-04-01', totalPages: 300 }), book({ id: 'a', format: 'audio', status: 'finished', finishedOn: '2026-04-02', totalPages: 600 })],
    [['p', '2026-04-01', 100], ['a', '2026-04-02', 60]]);
  const ps = L.periodStats(d, 'year', '2026-06-01');
  assert.equal(L.yearSummary(d, '2026').count, 2);
  assert.deepEqual([ps.pages, ps.audio], [100, 60]);
});

test('firstYear: earliest finished book or entry', () => {
  assert.equal(L.firstYear(mk([], [])), null);
  const d = mk([book({ id: 'f', status: 'finished', finishedOn: '2023-02-01' }), book({ id: 'r' })], [['r', '2024-05-05', 10]]);
  assert.equal(L.firstYear(d), '2023');
  assert.equal(L.firstYear(mk([book({ id: 'r' })], [['r', '2022-05-05', 10], ['r', '2025-01-01', 20]])), '2022');
});

test('sharePct never shows 100 below the goal', () => {
  assert.equal(L.sharePct(0.996), 99);
  assert.equal(L.sharePct(1), 100);
  assert.equal(L.sharePct(1 - 1e-12), 100);
  assert.equal(L.sharePct(1.5), 150);
  assert.equal(L.sharePct(0.333), 33);
  assert.equal(L.sharePct(0), 0);
});

test('cover helpers: marker, inline and missing photos', () => {
  const map = new Map([['a', 'data:image/jpeg;base64,AAA']]);
  assert.equal(L.coverSrc({ id: 'a', cover: L.COVER_MARK }, map), 'data:image/jpeg;base64,AAA');
  assert.equal(L.coverSrc({ id: 'b', cover: L.COVER_MARK }, map), null);
  assert.equal(L.coverSrc({ id: 'c', cover: 'data:image/jpeg;base64,BBB' }, map), 'data:image/jpeg;base64,BBB');
  assert.equal(L.coverSrc({ id: 'd', cover: null }, map), null);
  assert.ok(L.isInlineCover('data:image/png;base64,x') && !L.isInlineCover('idb') && !L.isInlineCover(null));
});

test('withInlineCovers puts photos back for export and leaves the stored blob alone', () => {
  const map = new Map([['a', 'data:image/jpeg;base64,AAA']]);
  const blob = { version: 2, settings: {}, entries: [], books: [{ id: 'a', cover: 'idb' }, { id: 'b', cover: 'idb' }, { id: 'c', cover: 'data:x' }, { id: 'd', cover: null }] };
  const out = L.withInlineCovers(blob, map);
  assert.deepEqual(out.books.map((b) => b.cover), ['data:image/jpeg;base64,AAA', null, 'data:x', null]);
  assert.equal(blob.books[0].cover, 'idb');
  assert.equal(L.validateBlob(L.withInlineCovers(L.emptyData(), map)), null);
});

test('cover colour is stable per title', () => {
  assert.equal(L.coverColor('Piranesi'), L.coverColor('Piranesi'));
  assert.match(L.coverColor('Piranesi'), /^#[0-9a-f]{6}$/);
  assert.ok(new Set(['A', 'B', 'C', 'Dune', 'Piranesi', 'Klara'].map(L.coverColor)).size > 1);
});

test('page shown before the reader types: that day, else the page before', () => {
  const a = book();
  const d = mk([a], [['a', '2026-12-08', 458]]);
  assert.equal(L.prefillPage(d, a, '2026-12-09'), 458);
  assert.equal(L.prefillPage(d, a, '2026-12-08'), 458); // that day's own entry
});

test('prefillMinutes: audiobook change, book pace, nothing yet, same day', () => {
  const au = book({ id: 'u', format: 'audio', totalPages: 970 });
  const d = mk([au], [['u', '2026-12-08', 120, 20]]);
  assert.equal(L.prefillMinutes(d, au, '2026-12-09', 145), 25); // 2 h 00 -> 2 h 25
  assert.equal(L.prefillMinutes(d, au, '2026-12-09', 120), null); // no change
  assert.equal(L.prefillMinutes(d, au, '2026-12-09', NaN), null);
  assert.equal(L.prefillMinutes(d, au, '2026-12-09', 100), null); // backwards
  // a day that already has an entry counts from that entry
  assert.equal(L.prefillMinutes(d, au, '2026-12-08', 130), 10);
  // book: first entry skipped, then 1.5 minutes per page
  const b = book();
  const p = mk([b], [['a', '2026-12-01', 100, 40], ['a', '2026-12-02', 120, 30], ['a', '2026-12-03', 140, 30]]);
  assert.equal(L.minutesPerUnit(p, b), 1.5);
  assert.equal(L.prefillMinutes(p, b, '2026-12-04', 160), 30);
  assert.equal(L.prefillMinutes(p, b, '2026-12-04', 141), 2); // 1.5 rounds up
  // no pace yet: only the first entry, or no minutes
  assert.equal(L.prefillMinutes(mk([b], [['a', '2026-12-01', 100, 40]]), b, '2026-12-04', 120), null);
  assert.equal(L.prefillMinutes(mk([b], [['a', '2026-12-01', 100], ['a', '2026-12-02', 120]]), b, '2026-12-04', 140), null);
});

test('applyShortcut adds, then clamps', () => {
  assert.equal(L.applyShortcut(110, 10, { min: 100, max: 662 }), 120); // onto a typed value
  assert.equal(L.applyShortcut(458, 25, { min: 458, max: 662 }), 483); // onto the current position
  assert.equal(L.applyShortcut(650, 25, { min: 458, max: 662 }), 662); // clamped to the end
  assert.equal(L.applyShortcut(100, -50, { min: 98, max: 662 }), 98); // never below the page before
});

test('backup reminder', () => {
  const week = run(T, 7), three = run(T, 3);
  assert.deepEqual(L.backupDue(L.addDays(T, -8), week, T), { due: true, days: 8 });
  assert.deepEqual(L.backupDue(L.addDays(T, -7), week, T), { due: false, days: 7 });
  assert.deepEqual(L.backupDue(null, three, T), { due: false, days: null }); // first week: quiet
  assert.deepEqual(L.backupDue(null, week, T), { due: true, days: null });
  assert.deepEqual(L.backupDue(T, week, T), { due: false, days: 0 });
});

test('milestones: thresholds, crossing, no repeat', () => {
  // 30-day streak, 2150 pages, 10 books finished this year
  const books = [book({ totalPages: 5000 }), ...Array.from({ length: 10 }, (_, i) => book({ id: 'f' + i, status: 'finished', finishedOn: '2026-03-0' + (i % 9 + 1) }))];
  const entries = Array.from({ length: 30 }, (_, i) => ['a', L.addDays(T, i - 29), i === 29 ? 2150 : 70 * (i + 1)]);
  const m = L.milestones(mk(books, entries), T);
  assert.deepEqual([...m].sort(), ['books:2026:10', 'day:' + T, 'pages:1000', 'pages:2000', 'streak:30', 'streak:7']);
  assert.equal(L.crossed(new Set(), m), 'books:2026:10'); // books outrank the day card, which outranks streaks and pages
  assert.equal(L.crossed(new Set(['books:2026:10']), m), 'day:' + T);
  assert.equal(L.crossed(new Set(['books:2026:10', 'day:' + T]), m), 'streak:30');
  // seventh day: a 6-day streak ending yesterday, then today
  const six = mk([book()], Array.from({ length: 6 }, (_, i) => ['a', L.addDays(T, i - 6), 10 * (i + 1)]));
  const seven = L.editEntry(six, 'a', T, 70);
  assert.equal(L.crossed(L.milestones(six, T), L.milestones(seven, T)), 'day:' + T); // the day card carries the streak line
  assert.equal(L.currentStreak(L.dayProgress(seven), T).count, 7);
  // backfill: six days before yesterday, then yesterday
  const gap = mk([book()], Array.from({ length: 6 }, (_, i) => ['a', L.addDays(T, i - 7), 10 * (i + 1)]));
  assert.equal(L.crossed(L.milestones(gap, T), L.milestones(L.editEntry(gap, 'a', L.addDays(T, -1), 70), T)), 'streak:7'); // a past day never gives a day card
  // no repeat: more pages the same day
  assert.equal(L.crossed(L.milestones(seven, T), L.milestones(L.editEntry(seven, 'a', T, 80), T)), null);
  // below the goal does not extend the streak; 5 pages + enough minutes does
  const short = mk([book()], [...Array.from({ length: 6 }, (_, i) => ['a', L.addDays(T, i - 6), 10 * (i + 1)]), ['a', T, 65]]);
  assert.ok(!L.milestones(short, T).has('streak:7'));
  assert.ok(L.milestones(L.editEntry(short, 'a', T, 65, 10), T).has('streak:7'));
  // the day card: only once, only for today, only when the goal is met
  const one = mk([book()], []);
  assert.ok(!L.milestones(one, T).has('day:' + T));
  assert.equal(L.crossed(L.milestones(one, T), L.milestones(L.editEntry(one, 'a', T, 10), T)), 'day:' + T);
  assert.equal(L.crossed(L.milestones(L.editEntry(one, 'a', T, 10), T), L.milestones(L.editEntry(one, 'a', T, 20), T)), null);
  assert.ok(!L.milestones(L.editEntry(one, 'a', T, 5, 5), T).has('day:' + T));
  // pages milestones stay page-based and leave audiobook minutes out
  const audio = mk([book({ format: 'audio', totalPages: 5000 })], [['a', T, 2500]]);
  assert.ok(!L.milestones(audio, T).has('pages:1000'));
});

test('quarter-star rating steps', () => {
  assert.equal(L.rateStep(null, 4), 4);
  assert.equal(L.rateStep(4, 0, 1), 4.25);
  assert.equal(L.rateStep(4.25, 0, 3), 4.75);
  assert.equal(L.rateStep(4.75, 5), 5);
  assert.equal(L.rateStep(4.25, 4), 4); // a whole star replaces the quarter
  assert.equal(L.rateStep(4, 4), null); // same whole star again clears
  assert.equal(L.rateStep(null, 0, 1), 0.25);
  assert.equal(L.rateStep(0.25, 0, 1), null);
  assert.equal(L.rateStep(4.5, 0, 2), 4); // same quarter again drops back to the whole star
  assert.equal(L.rateStep(5, 0, 1), 5);
  for (const r of [0.25, 1.5, 4.75, 5]) assert.equal(L.validateBlob({ version: 2, settings: L.defaultSettings(), books: [L.newBook({ id: 'a', title: 'A', totalPages: 9, createdOn: T, rating: r })], entries: [] }), null);
});

test('start and finish dates', () => {
  const d = mk([book({ status: 'finished', finishedOn: '2026-12-01' })], [['a', '2026-10-28', 20], ['a', '2026-11-20', 90]]);
  const b = d.books[0];
  assert.equal(L.startedOf(d, b), '2026-10-28');
  assert.equal(L.startedOf(d, { ...b, startedOn: '2026-10-20' }), '2026-10-20');
  assert.equal(L.startedOf(mk([b], []), b), null);
  assert.equal(L.validateStarted(d, b, '2026-10-20', T), null);
  assert.equal(L.validateStarted(d, b, '', T), null);
  assert.ok(L.validateStarted(d, b, '2026-10-29', T)); // after the first logged day
  assert.ok(L.validateStarted(mk([b], []), b, '2026-12-02', T)); // after Finished
  assert.ok(L.validateStarted(d, b, '2027-01-01', T));
  assert.equal(L.validateFinished(d, b, '2026-12-05', T), null);
  assert.ok(L.validateFinished(d, b, '2026-10-01', T)); // before Started
  assert.ok(L.validateFinished(d, b, '2026-12-11', T)); // future
  assert.ok(L.validateFinished(d, b, '', T));
});

test('finishing logs the rest of the book', () => {
  const paper = book({ id: 'p' }), audio = book({ id: 'u', format: 'audio', totalPages: 359 });
  // paperback 640/662, last logged yesterday: 22 pages count on the finish day
  const d = mk([paper], [['p', '2026-12-09', 640]]);
  const r = L.finishRest(d, paper, T);
  assert.deepEqual(L.entriesOf(r, 'p').at(-1), { bookId: 'p', date: T, page: 662, minutes: null });
  assert.equal(L.countedOn(r, T).pages, 22);
  // finishing on the day of the last entry merges into it
  const same = L.finishRest(d, paper, '2026-12-09');
  assert.equal(L.entriesOf(same, 'p').length, 1);
  assert.equal(L.currentPage(same, paper), 662);
  // audiobook with no entries: full length as minutes listened that day
  const a = mk([audio], []);
  assert.equal(L.countedOn(L.finishRest(a, audio, T), T).audioMinutes, 359);
  // audiobook whose finish-day entry already has minutes: the rest is added to them
  const am = mk([audio], [['u', T, 300, 40]]);
  assert.equal(L.countedOn(L.finishRest(am, audio, T), T).audioMinutes, 40 + 59);
  // a book already marked finished at 640/662 (finished before the rest was logged): same credit on its finish date
  const old = { ...paper, status: 'finished', finishedOn: T };
  assert.equal(L.countedOn(L.finishRest(mk([old], [['p', '2026-12-09', 640]]), old, T), T).pages, 22);
  // already at the total: nothing added, same object
  const done = mk([paper], [['p', '2026-12-09', 662]]);
  assert.equal(L.finishRest(done, paper, T), done);
});

test('Finished cannot be before the last logged day', () => {
  const b = book({ status: 'finished', finishedOn: T });
  const d = mk([b], [['a', '2026-12-05', 100], ['a', '2026-12-08', 662]]);
  assert.equal(L.validateFinished(d, b, '2026-12-08', T), null);
  assert.equal(L.validateFinished(d, b, '2026-12-07', T), 'Finished cannot be before the last logged day.');
});

test('books finished in a period', () => {
  const d = mk([book({ id: 'a', status: 'finished', finishedOn: '2026-12-02' }), book({ id: 'b', status: 'finished', finishedOn: '2026-11-30' }),
    book({ id: 'c', status: 'finished', finishedOn: '2025-12-31' }), book({ id: 'd' })], []);
  assert.equal(L.booksFinishedIn(d, '2026-12'), 1);
  assert.equal(L.booksFinishedIn(d, '2026'), 2);
  assert.equal(L.booksFinishedIn(d, '2024'), 0);
});

test('book goal progress: off when missing or null', () => {
  const d = mk([book({ status: 'finished', finishedOn: '2026-12-02' })], []);
  assert.deepEqual(L.bookGoalsOf(d.settings), { month: null, year: null });
  assert.deepEqual(L.bookGoalProgress(d, T), { month: null, year: null });
  d.settings = { ...d.settings, bookGoals: { month: 3, year: null } };
  assert.deepEqual(L.bookGoalProgress(d, T), { month: { done: 1, goal: 3 }, year: null });
  d.settings.bookGoals.year = 24;
  assert.deepEqual(L.bookGoalProgress(d, T).year, { done: 1, goal: 24 });
});

test('pace needed per day', () => {
  const d = mk([book({ id: 'a', totalPages: 662, target: '2026-12-19' })], [['a', '2026-12-09', 482]]);
  const b = d.books[0];
  assert.deepEqual(L.paceNeeded(d, b, T), { need: 18, read: 0, done: false, days: 10, left: 180 }); // 10 days counting today
  assert.equal(L.paceNeeded(d, { ...b, target: T }, T).need, 180); // target today: one day
  assert.equal(L.paceNeeded(d, { ...b, target: '2026-12-20' }, T).need, 17); // 180 / 11 rounds up
  assert.deepEqual(L.paceNeeded(d, { ...b, target: '2026-12-09' }, T), { passed: true });
  assert.equal(L.paceNeeded(d, { ...b, target: null }, T), null);
  assert.equal(L.paceNeeded(d, { ...b, status: 'paused' }, T), null);
  assert.equal(L.paceNeeded(d, { ...b, status: 'finished', target: '2026-12-09' }, T), null); // finished is never "passed"
  assert.equal(L.paceNeeded(mk([b], [['a', '2026-12-09', 662]]), b, T), null); // nothing left
  assert.equal(L.paceNeeded(mk([b], [['a', '2026-12-09', 662]]), { ...b, target: '2026-12-09' }, T), null); // passed, but at the end
  const au = book({ id: 'u', format: 'audio', totalPages: 600, target: '2026-12-19' });
  assert.equal(L.paceNeeded(mk([au], [['u', '2026-12-09', 300]]), au, T).need, 30); // minutes
});

test('pace needed: stable through the day, done when reached', () => {
  const b = book({ id: 'a', totalPages: 662, target: '2026-12-19' });
  const before = L.paceNeeded(mk([b], [['a', '2026-12-09', 482]]), b, T);
  const after = L.paceNeeded(mk([b], [['a', '2026-12-09', 482], ['a', T, 490]]), b, T);
  assert.deepEqual([after.need, after.left, after.days], [before.need, before.left, before.days]);
  assert.deepEqual([after.read, after.done], [8, false]);
  const done = L.paceNeeded(mk([b], [['a', '2026-12-09', 482], ['a', T, 500]]), b, T);
  assert.deepEqual([done.need, done.read, done.done], [18, 18, true]);
  assert.equal(L.paceNeeded(mk([b], [['a', '2026-12-09', 482], ['a', T, 600]]), b, T).done, true); // more than needed
  // finishing the book today keeps the row (the start of the day had pages left)
  assert.equal(L.paceNeeded(mk([b], [['a', '2026-12-09', 482], ['a', T, 662]]), b, T).done, true);
});

test('pace needed: next day and backfilled yesterday', () => {
  const b = book({ id: 'a', totalPages: 662, target: '2026-12-19' });
  // read 30 yesterday: today's need falls, because today starts further on (150 left over 10 days)
  const next = L.paceNeeded(mk([b], [['a', '2026-12-09', 482], ['a', '2026-12-10', 512]]), b, '2026-12-11');
  assert.deepEqual([next.need, next.read, next.days, next.left], [17, 0, 9, 150]);
  // an entry backfilled for yesterday moves the start of today
  const back = L.paceNeeded(mk([b], [['a', '2026-12-09', 482], ['a', '2026-12-09', 512]]), b, T);
  assert.equal(back.left, 150);
  const audio = book({ id: 'u', format: 'audio', totalPages: 600, target: '2026-12-19' });
  const au = L.paceNeeded(mk([audio], [['u', '2026-12-09', 300], ['u', T, 320]]), audio, T);
  assert.deepEqual([au.need, au.read, au.done], [30, 20, false]);
});

test('streak need: met, keep, nudge, start', () => {
  const g = { pages: 10, minutes: 10 };
  const run = (days, today = T) => L.streakNeed(days, L.currentStreak(days, today), g, today);
  assert.deepEqual(run({ '2026-12-09': 1, [T]: 1 }), { state: 'met', pages: 0, minutes: 0 });
  assert.deepEqual(run({ '2026-12-09': 1, [T]: 1.7 }).state, 'met'); // over 100 percent
  assert.deepEqual(run({ '2026-12-08': 1, '2026-12-09': 1 }), { state: 'keep', pages: 10, minutes: 10 });
  assert.deepEqual(run({ '2026-12-09': 1, [T]: 0.7 }), { state: 'keep', pages: 3, minutes: 3 }); // 0.3 x 10, rounded up
  assert.deepEqual(run({ '2026-12-09': 1, [T]: 0.64 }), { state: 'keep', pages: 4, minutes: 4 }); // 3.6 rounds up
  assert.equal(run({ '2026-12-08': 1 }).state, 'nudge');
  assert.equal(run({ '2026-12-05': 1 }).state, 'start');
  assert.equal(run({}).state, 'start');
  assert.deepEqual(run({ '2026-12-05': 1, [T]: 0.5 }), { state: 'start', pages: 5, minutes: 5 });
});

test('target validation', () => {
  assert.equal(L.validateTarget('', T), null);
  assert.equal(L.validateTarget(T, T), null);
  assert.equal(L.validateTarget('2027-01-01', T), null);
  assert.ok(L.validateTarget('2026-12-09', T));
  assert.ok(L.validateTarget('nonsense', T));
});

test('blob accepts book goals and targets, missing means off', () => {
  const ok = mk([book({ target: '2026-12-31' })], []);
  ok.settings = { ...ok.settings, bookGoals: { month: 3, year: null } };
  assert.equal(L.validateBlob(ok), null);
  assert.equal(L.validateBlob(mk([book()], [])), null);
  assert.match(L.validateBlob({ ...ok, settings: { ...ok.settings, bookGoals: { month: 0, year: null } } }), /settings/);
  assert.match(L.validateBlob({ ...ok, settings: { ...ok.settings, bookGoals: { month: 2.5, year: null } } }), /settings/);
  assert.match(L.validateBlob({ ...ok, settings: { ...ok.settings, bookGoals: { month: 2 } } }), /settings/);
  assert.match(L.validateBlob(mk([book({ target: 'soon' })], [])), /book/);

});

// reading week of 2026-12-07..13: paper Mon 30 and Tue 5 pages (the goal is 10 pages), an audiobook Tue 20 min (goal 10 min), an e-book Wed 12 pages with 15 min
const pdata = () => mk(
  [book({ id: 'p', author: 'Ann', genre: 'Fantasy', status: 'finished', finishedOn: '2026-12-09' }), book({ id: 'e', format: 'ebook', author: 'Ann', genre: 'Fantasy', status: 'finished', finishedOn: '2026-11-20' }),
    book({ id: 'u', format: 'audio', title: 'U', author: 'Bob', genre: 'Crime', totalPages: 600, status: 'finished', finishedOn: '2026-12-08' }), book({ id: 'n', author: 'Cy', status: 'finished', finishedOn: '2026-12-10' })],
  [['p', '2026-12-07', 30, 40], ['p', '2026-12-08', 35], ['u', '2026-12-08', 25, 20], ['e', '2026-12-09', 12, 15]]);

test('dayEntries', () => {
  const e = L.dayEntries(pdata(), '2026-12-08');
  assert.deepEqual(e.map((x) => [x.book.id, x.read, x.minutes]), [['p', 5, null], ['u', 25, 20]]);
  assert.deepEqual(L.dayEntries(pdata(), '2026-12-01'), []);
});

test('calendarWeeks: Wednesday-first padding, month lengths, states, today and future', () => {
  const g = { '2026-04-01': 1, '2026-04-02': 0.5, '2026-04-04': 1.4, '2026-04-30': 0.2 };
  const w = L.calendarWeeks(g, '2026-04', '2026-05-02'); // 1 April 2026 is a Wednesday
  assert.deepEqual(w[0].slice(0, 3).map((c) => c && c.date), [null, null, '2026-04-01']);
  assert.ok(w.every((r) => r.length === 7));
  assert.equal(w.flat().filter(Boolean).length, 30);
  const by = Object.fromEntries(w.flat().filter(Boolean).map((c) => [c.date, c]));
  assert.deepEqual([by['2026-04-01'].state, by['2026-04-02'].state, by['2026-04-03'].state, by['2026-04-04'].state, by['2026-04-30'].state], ['met', 'some', 'none', 'met', 'some']);
  assert.ok(w.flat().filter(Boolean).every((c) => !c.today));
  const cur = L.calendarWeeks(g, '2026-04', '2026-04-03').flat().filter(Boolean);
  assert.deepEqual(cur.filter((c) => c.today).map((c) => c.date), ['2026-04-03']);
  assert.equal(cur.find((c) => c.date === '2026-04-04').state, 'future'); // future wins over data
  assert.equal(cur.find((c) => c.date === '2026-04-03').state, 'none');
  assert.equal(L.calendarWeeks({}, '2027-02', '2027-03-01').flat().filter(Boolean).length, 28); // Monday 1st: no padding, 4 rows
  assert.equal(L.calendarWeeks({}, '2027-02', '2027-03-01').length, 4);
  assert.equal(L.calendarWeeks({}, '2026-12', '2026-12-31').flat().filter(Boolean).length, 31);
});

test('calendarWeeks: met days know their met neighbours, across week rows but not month edges', () => {
  // April 2026: the 1st is a Wednesday, so the 5th is a Sunday and the 6th a Monday
  const g = { '2026-03-31': 1, '2026-04-01': 1, '2026-04-02': 1, '2026-04-05': 1, '2026-04-06': 1, '2026-04-08': 1, '2026-04-09': 0.5 };
  const by = Object.fromEntries(L.calendarWeeks(g, '2026-04', '2026-05-02').flat().filter(Boolean).map((c) => [c.date, c]));
  const run = (d) => [by[d].runPrev, by[d].runNext];
  assert.deepEqual(run('2026-04-01'), [false, true]); // the month edge ends the run
  assert.deepEqual(run('2026-04-02'), [true, false]);
  assert.deepEqual(run('2026-04-05'), [false, true]); // Sunday into Monday on the next row
  assert.deepEqual(run('2026-04-06'), [true, false]);
  assert.deepEqual(run('2026-04-08'), [false, false]); // next day only some reading
  assert.equal(by['2026-04-09'].runPrev, undefined);
});

test('mergeBlobs: what only one device changed is kept, from either side', () => {
  const bk = (id, extra = {}) => L.newBook({ id, title: 'T' + id, author: 'A', totalPages: 300, createdOn: '2026-11-01', ...extra });
  const base = { version: 2, settings: L.defaultSettings(), books: [bk('a'), bk('b'), bk('c')], entries: [{ bookId: 'a', date: '2026-12-01', page: 20, minutes: null }] };
  const local = structuredClone(base), remote = structuredClone(base);
  local.entries.push({ bookId: 'a', date: '2026-12-02', page: 40, minutes: 15 }); // phone logged
  remote.books.find((b) => b.id === 'b').title = 'Renamed'; // computer renamed b
  remote.books = remote.books.filter((b) => b.id !== 'c'); // and deleted c
  local.books.push(bk('d')); // phone added d
  remote.settings.shortcuts.book = [5, 50];
  const { blob, ok } = L.mergeBlobs(L.syncBase(base), local, remote);
  assert.ok(ok);
  assert.deepEqual(blob.books.map((b) => b.id), ['a', 'b', 'd']);
  assert.equal(blob.books.find((b) => b.id === 'b').title, 'Renamed');
  assert.deepEqual(blob.entries.map((e) => e.date), ['2026-12-01', '2026-12-02']);
  assert.deepEqual(blob.settings.shortcuts.book, [5, 50]);
});

test('mergeBlobs: ties keep the higher page for an entry and this device for a book', () => {
  const bk = (id, extra = {}) => L.newBook({ id, title: 'T' + id, author: 'A', totalPages: 300, createdOn: '2026-11-01', ...extra });
  const base = { version: 2, settings: L.defaultSettings(), books: [bk('a')], entries: [] };
  const local = structuredClone(base), remote = structuredClone(base);
  local.entries.push({ bookId: 'a', date: '2026-12-02', page: 50, minutes: null });
  remote.entries.push({ bookId: 'a', date: '2026-12-02', page: 60, minutes: 20 });
  local.books[0].title = 'Phone title'; remote.books[0].title = 'Computer title';
  const { blob, ok } = L.mergeBlobs(base, local, remote);
  assert.ok(ok);
  assert.equal(blob.entries[0].page, 60);
  assert.equal(blob.books[0].title, 'Phone title');
});

test('mergeBlobs: a deleted book drops entries the other device added; photos compare by fingerprint', () => {
  const bk = (id, extra = {}) => L.newBook({ id, title: 'T' + id, author: 'A', totalPages: 300, createdOn: '2026-11-01', ...extra });
  const photo = 'data:image/jpeg;base64,' + 'x'.repeat(5000);
  const base = { version: 2, settings: L.defaultSettings(), books: [bk('a', { cover: photo }), bk('b')], entries: [] };
  const local = structuredClone(base), remote = structuredClone(base);
  local.books = local.books.filter((b) => b.id !== 'b');
  remote.entries.push({ bookId: 'b', date: '2026-12-03', page: 10, minutes: null });
  const stored = L.syncBase(base);
  assert.ok(stored.books[0].cover.length < 30); // the base keeps a fingerprint, not the photo
  const { blob, ok } = L.mergeBlobs(stored, local, remote);
  assert.ok(ok);
  assert.deepEqual(blob.books.map((b) => b.id), ['a']);
  assert.equal(blob.books[0].cover, photo); // unchanged photo comes through whole
  assert.equal(blob.entries.length, 0);
  const newer = structuredClone(remote); newer.books[0].cover = 'data:image/jpeg;base64,' + 'y'.repeat(5000);
  assert.equal(L.mergeBlobs(stored, local, newer).blob.books[0].cover, newer.books[0].cover); // a new photo on the other device wins
});

test('mergeBlobs: pages that would go backwards take one device\'s book whole; no base treats all as ties', () => {
  const bk = (id, extra = {}) => L.newBook({ id, title: 'T' + id, author: 'A', totalPages: 300, createdOn: '2026-11-01', ...extra });
  const base = { version: 2, settings: L.defaultSettings(), books: [bk('a')], entries: [{ bookId: 'a', date: '2026-12-01', page: 30, minutes: null }] };
  const local = structuredClone(base), remote = structuredClone(base);
  local.entries.push({ bookId: 'a', date: '2026-12-03', page: 60, minutes: null });
  remote.entries.push({ bookId: 'a', date: '2026-12-02', page: 70, minutes: null }); // 70 then 60 would go backwards
  const { blob, ok } = L.mergeBlobs(base, local, remote);
  assert.ok(ok);
  assert.deepEqual(blob.entries.map((e) => e.page), [30, 60]);
  const noBase = L.mergeBlobs(null, local, local);
  assert.ok(noBase.ok);
  assert.equal(noBase.blob.entries.length, 2);
});

test('base text size follows the phone body size within 16..20', () => {
  assert.equal(L.baseFontPx(17), 16); // the iPhone default
  assert.equal(L.baseFontPx(13), 16); // desktop WebKit: clamped up
  assert.equal(L.baseFontPx(23), 20); // a large setting is capped
  assert.ok(Math.abs(L.baseFontPx(19) - 17.88) < 0.01);
  assert.equal(L.baseFontPx(NaN), 16);
});

test('reading timer minutes and clock', () => {
  const s = 1_000_000_000_000;
  assert.equal(L.timerMinutes(s, s), 1); // 0 s counts as 1
  assert.equal(L.timerMinutes(s, s + 32 * 60000), 32);
  assert.equal(L.timerMinutes(s, s + 89 * 1000), 1); // 1.48 min
  assert.equal(L.timerMinutes(s, s + 90 * 1000), 2); // 1.5 min rounds up
  assert.equal(L.timerMinutes(s, s - 5000), 1); // clock moved back
  assert.equal(L.clockText(s, s), '0:00');
  assert.equal(L.clockText(s, s + 12 * 60000 + 5000), '12:05');
  assert.equal(L.clockText(s, s + 3600000 + 61000), '1:01:01');
  assert.equal(L.clockText(s, s - 1000), '0:00');
  // pause and resume: paused time does not count
  const t = { bookId: 'b', start: s };
  const p = L.pauseTimer(t, s + 10 * 60000);
  assert.equal(L.timerEnd(p, s + 99 * 60000), s + 10 * 60000); // frozen while paused
  assert.equal(L.pauseTimer(p, s + 20 * 60000), p); // pausing twice keeps the first pause
  const r = L.resumeTimer(p, s + 40 * 60000);
  assert.deepEqual(r, { bookId: 'b', start: s + 30 * 60000 });
  assert.equal(L.timerMinutes(r.start, L.timerEnd(r, s + 45 * 60000)), 15); // 10 before + 5 after
  assert.equal(L.resumeTimer(t, s + 5), t); // resume of a running timer changes nothing
});

test('sync code: 26 base32 characters in groups of four, 16 bytes, forgiving to parse', () => {
  const c = L.makeCode();
  assert.match(c, /^([A-Z2-7]{4}-){6}[A-Z2-7]{2}$/);
  assert.notEqual(L.makeCode(), c);
  assert.equal(L.codeBytes(c).length, 16);
  assert.equal(L.cleanCode(c.toLowerCase().replaceAll('-', ' ')), c);
  assert.equal(L.cleanCode('ABCD'), null);
  assert.equal(L.cleanCode(c.replace(/^./, '1')), null); // 1 is not in the alphabet
  assert.equal(L.cleanCode(c + 'A'), null);
});

test('sync key: https address and code, parsed both ways', () => {
  const c = L.makeCode();
  assert.equal(L.syncKey('https://sync.example', c), 'https://sync.example/#' + c);
  assert.deepEqual(L.parseSyncKey('  https://sync.example/#' + c.toLowerCase() + ' '), { server: 'https://sync.example', code: c });
  assert.deepEqual(L.parseSyncKey('https://sync.example/some/path#' + c), { server: 'https://sync.example', code: c });
  for (const bad of ['', c, 'https://sync.example', 'http://sync.example/#' + c, 'sync.example/#' + c, 'https://sync.example/#ABCD', 'https://localhost/#' + c, 'https://u:p@sync.example/#' + c]) assert.equal(L.parseSyncKey(bad), null, bad);
  assert.equal(L.parseServer('https://sync.example/'), 'https://sync.example');
  assert.equal(L.parseServer('http://sync.example'), null);
  assert.equal(L.parseServer('not an address'), null);
});

test('sync keys: three independent derivations, stable per code, and encryption round trip', async () => {
  const c = L.makeCode(), a = await L.deriveSync(c), b = await L.deriveSync(c), other = await L.deriveSync(L.makeCode());
  assert.match(a.id, /^[0-9a-f]{64}$/);
  assert.match(a.token, /^[0-9a-f]{64}$/);
  assert.equal(a.id, b.id);
  assert.equal(a.token, b.token);
  assert.notEqual(a.id, a.token);
  assert.notEqual(a.id, other.id);
  const text = JSON.stringify({ title: 'Secret book' });
  const body = await L.encryptText(a.key, text);
  assert.equal(new TextDecoder().decode(body).includes('Secret'), false);
  assert.equal(body.length, 12 + new TextEncoder().encode(text).length + 16);
  assert.equal(await L.decryptText(b.key, body), text); // same code, another derivation
  assert.notDeepEqual(await L.encryptText(a.key, text), body); // fresh IV each time
  await assert.rejects(L.decryptText(other.key, body)); // wrong code
  const bent = body.slice(); bent[20] ^= 1;
  await assert.rejects(L.decryptText(a.key, bent)); // changed in transit
  await assert.rejects(L.deriveSync('nope'));
});

test('syncAgo reads as just now, minutes, hours, days', () => {
  const t = Date.parse('2026-12-02T10:00:00Z'), at = (s) => L.syncAgo(new Date(t - s * 1000).toISOString(), t);
  assert.equal(at(0), 'just now');
  assert.equal(at(59), 'just now');
  assert.equal(at(60), '1 minute ago');
  assert.equal(at(600), '10 minutes ago');
  assert.equal(at(3600), '1 hour ago');
  assert.equal(at(7200), '2 hours ago');
  assert.equal(at(86400 * 3), '3 days ago');
  assert.equal(L.syncAgo(new Date(t + 5000).toISOString(), t), 'just now'); // clock a little ahead
});

test('booksByDay: books of each day of a month, in book order', () => {
  const d = mk([book({ id: 'a' }), book({ id: 'u', format: 'audio', totalPages: 600 }), book({ id: 'c' })],
    [['c', '2026-12-02', 10], ['u', '2026-12-02', 20], ['a', '2026-12-02', 5], ['a', '2026-12-05', 9], ['a', '2026-11-30', 3], ['c', '2027-01-01', 4]]);
  const m = L.booksByDay(d, '2026-12');
  assert.deepEqual(Object.keys(m).sort(), ['2026-12-02', '2026-12-05']);
  assert.deepEqual(m['2026-12-02'].map((b) => b.id), ['a', 'u', 'c']); // audiobook included, data.books order
  assert.deepEqual(L.booksByDay(d, '2026-11')['2026-11-30'].map((b) => b.id), ['a']); // month boundary
  assert.deepEqual(L.booksByDay(d, '2026-10'), {}); // a month without entries
});

// --- goals-tab: per-month goals ---

const fin = (id, on, over = {}) => book({ id, title: id.toUpperCase(), status: 'finished', startedOn: '2026-01-01', finishedOn: on, ...over });
const withGoals = (d, bookGoals) => ({ ...d, settings: { ...d.settings, bookGoals: { month: null, year: null, ...bookGoals } } });

test('monthGoalFor: own entry, legacy for the current month only, else none', () => {
  const s = (bookGoals) => ({ ...L.defaultSettings(), bookGoals });
  assert.equal(L.monthGoalFor(L.defaultSettings(), '2026-12', T), null);
  assert.equal(L.monthGoalFor(s({ month: null, year: null, months: { '2026-12': 4 } }), '2026-12', T), 4);
  assert.equal(L.monthGoalFor(s({ month: 3, year: null }), '2026-12', T), 3, 'legacy applies to the current month');
  assert.equal(L.monthGoalFor(s({ month: 3, year: null }), '2026-11', T), null, 'not to a past month');
  assert.equal(L.monthGoalFor(s({ month: 3, year: null }), '2027-01', T), null, 'nor a later one');
  assert.equal(L.monthGoalFor(s({ month: 3, year: null, months: { '2026-12': 5 } }), '2026-12', T), 5, 'own entry wins');
});

test('validateMonthGoal and setMonthGoal', () => {
  assert.equal(L.validateMonthGoal('4', '2026-12', T), null);
  assert.equal(L.validateMonthGoal('', '2026-12', T), null);
  assert.equal(L.validateMonthGoal('3', '2027-02', T), null);
  for (const bad of ['0', '2.5', 'abc', '-1']) assert.match(L.validateMonthGoal(bad, '2026-12', T), /whole number/);
  assert.match(L.validateMonthGoal('3', '2026-11', T), /over/);
  assert.match(L.validateMonthGoal('', '2026-11', T), /over/);
  const s0 = L.defaultSettings(), s1 = L.setMonthGoal(s0, '2026-12', 4);
  assert.equal(s0.bookGoals, undefined, 'never mutates');
  assert.deepEqual(s1.bookGoals.months, { '2026-12': 4 });
  assert.deepEqual(L.setMonthGoal(s1, '2026-12', null).bookGoals.months, {});
  assert.deepEqual(L.setMonthGoal(s1, '2027-01', 2).bookGoals.months, { '2026-12': 4, '2027-01': 2 });
  assert.equal(L.validateBlob({ ...mk([], []), settings: s1 }), null);
  const legacy = { ...s0, bookGoals: { month: 3, year: 10 } };
  assert.equal(L.monthGoalFor(L.setMonthGoal(legacy, '2026-12', null, T), '2026-12', T), null, 'a clear is not undone by the legacy goal');
  assert.equal(L.setMonthGoal(legacy, '2026-12', 5, T).bookGoals.year, 10, 'year goal kept');
  assert.equal(L.setYearGoal(s1, 24).bookGoals.year, 24);
  assert.deepEqual(L.setYearGoal(s1, 24).bookGoals.months, { '2026-12': 4 });
});

test('lastMonthGoal: latest earlier goal, else legacy', () => {
  const s = (bookGoals) => ({ ...L.defaultSettings(), bookGoals });
  assert.equal(L.lastMonthGoal(s({ month: null, year: null, months: { '2026-10': 2, '2026-11': 3, '2027-01': 9 } }), '2026-12'), 3);
  assert.equal(L.lastMonthGoal(s({ month: 6, year: null }), '2026-12'), 6);
  assert.equal(L.lastMonthGoal(L.defaultSettings(), '2026-12'), null);
});

test('monthSlots: partial, met with bonus, no goal', () => {
  const d = withGoals(mk([fin('a', '2026-12-02'), fin('b', '2026-11-03'), fin('c', '2026-11-20'), fin('d', '2026-11-01'), fin('e', '2026-11-28')], []), { months: { '2026-12': 4, '2026-11': 3 } });
  const dec = L.monthSlots(d, '2026-12', T);
  assert.deepEqual([dec.goal, dec.slots.map((b) => b?.id ?? null), dec.bonus.length, dec.left, dec.daysLeft], [4, ['a', null, null, null], 0, 3, 22]);
  const nov = L.monthSlots(d, '2026-11', T);
  assert.deepEqual([nov.slots.map((b) => b.id), nov.bonus.map((b) => b.id), nov.left, nov.daysLeft], [['d', 'b', 'c'], ['e'], 0, 0]);
  const none = L.monthSlots(d, '2026-10', T);
  assert.deepEqual([none.goal, none.slots, none.bonus, none.left], [null, [], [], 0]);
  assert.equal(L.monthSlots(d, '2027-01', T).daysLeft, 31);
  assert.equal(L.monthSlots(withGoals(d, {}), '2026-12', T).goal, null);
});

test('pastMonths: newest first, own goal, bonus, gaps and months before any goal', () => {
  const d = withGoals(mk([fin('a', '2026-12-02'), fin('b', '2026-10-03'), fin('c', '2026-10-20'), fin('d', '2026-10-21'), fin('e', '2026-11-01'), fin('f', '2026-11-02'),
    fin('g', '2026-11-03'), fin('h', '2026-11-04'), fin('i', '2026-08-04')], []), { months: { '2026-10': 3, '2026-11': 3, '2026-09': 2 } });
  assert.deepEqual(L.pastMonths(d, T), [
    { ym: '2026-11', goal: 3, done: 4, bonus: 1 },
    { ym: '2026-10', goal: 3, done: 3, bonus: 0 },
    { ym: '2026-09', goal: 2, done: 0, bonus: 0 },
    { ym: '2026-08', goal: null, done: 1, bonus: 0 },
  ]);
  assert.deepEqual(L.pastMonths(mk([], []), T), []);
  assert.deepEqual(L.pastMonths(withGoals(mk([fin('a', '2026-12-02')], []), { month: 3 }), T), [], 'the current month is not past, legacy goal or not');
});

test('finishedIn and yearGrid', () => {
  const d = mk([fin('b', '2026-03-09'), fin('a', '2026-03-09'), fin('c', '2026-11-02'), fin('d', '2025-12-30'), book({ id: 'r' })], []);
  assert.deepEqual(L.finishedIn(d, '2026-03').map((b) => b.id), ['a', 'b'], 'finish date, then title');
  assert.deepEqual(L.yearGrid(d, '2026').map((m) => [m.ym, m.books.map((b) => b.id)]), [['2026-11', ['c']], ['2026-03', ['a', 'b']]]);
  assert.deepEqual(L.yearGrid(d, '2024'), []);
});

test('deadlines: reading books with a target, soonest first, passed kept, paused left out', () => {
  const d = mk([book({ id: 'a', title: 'A', target: '2026-12-16' }), book({ id: 'b', title: 'B', target: '2026-12-12' }), book({ id: 'c', title: 'C', target: '2026-12-01' }),
    book({ id: 'p', title: 'P', status: 'paused', target: '2026-12-11' }), book({ id: 'n', title: 'N' })], []);
  const list = L.deadlines(d, T);
  assert.deepEqual(list.map((x) => x.book.id), ['c', 'b', 'a']);
  assert.equal(list[0].pace.passed, true);
  assert.equal(list[1].pace.need, Math.ceil(662 / 3));
  assert.deepEqual(L.deadlines(mk([book()], []), T), []);
});

test('blob accepts a month goal map, refuses a bad key or value', () => {
  const ok = withGoals(mk([book()], []), { months: { '2026-12': 4, '2027-01': 2 } });
  assert.equal(L.validateBlob(ok), null);
  assert.equal(L.validateBlob(withGoals(mk([book()], []), { month: 3 })), null);
  for (const months of [{ '2026-13': 3 }, { '2026-1': 3 }, { december: 3 }, { '2026-12': 0 }, { '2026-12': 2.5 }, { '2026-12': '3' }, []]) {
    assert.match(L.validateBlob(withGoals(mk([book()], []), { months })), /settings/, JSON.stringify(months));
  }
});

test('periodRange: month lengths and year', () => {
  assert.deepEqual(L.periodRange('month', '2026-02-10'), { from: '2026-02-01', to: '2026-02-28' });
  assert.deepEqual(L.periodRange('month', '2028-02-10'), { from: '2028-02-01', to: '2028-02-29' }); // leap year
  assert.deepEqual(L.periodRange('month', '2026-12-31'), { from: '2026-12-01', to: '2026-12-31' });
  assert.deepEqual(L.periodRange('year', '2026-06-15'), { from: '2026-01-01', to: '2026-12-31' });
});

// paper Mon 30 pages (40 min) and Tue 5 pages, an audiobook Tue 20 min, an e-book Wed 12 pages (15 min), an audiobook in November (position change only)
const sdata = () => mk(
  [book({ id: 'p' }), book({ id: 'e', format: 'ebook' }), book({ id: 'u', format: 'audio', totalPages: 600 })],
  [['p', '2026-12-07', 30, 40], ['p', '2026-12-08', 35], ['u', '2026-12-08', 25, 20], ['e', '2026-12-09', 12, 15], ['u', '2026-11-03', 25]]);

test('periodStats: pages, minutes read, minutes listened and their days', () => {
  const s = L.periodStats(sdata(), 'month', '2026-12-01');
  assert.deepEqual(s, { pages: 47, mins: 55, audio: 20, pageDays: 3, audioDays: 1 });
});

test('periodStats: audiobook minutes fall back to the position change and never count as minutes read', () => {
  const s = L.periodStats(sdata(), 'month', '2026-11-15');
  assert.deepEqual(s, { pages: 0, mins: 0, audio: 25, pageDays: 0, audioDays: 1 });
});

test('periodStats: a year spans its months, another year is empty', () => {
  const s = L.periodStats(sdata(), 'year', '2026-06-01');
  assert.equal(s.pages, 47);
  assert.equal(s.audioDays, 2);
  assert.deepEqual(L.periodStats(sdata(), 'year', '2025-06-01'), { pages: 0, mins: 0, audio: 0, pageDays: 0, audioDays: 0 });
});

test('badgeCount: 1 while today is not met, 0 once it is', () => {
  assert.equal(L.badgeCount({}, '2026-12-04'), 1);
  assert.equal(L.badgeCount({ '2026-12-04': 0.5 }, '2026-12-04'), 1);
  assert.equal(L.badgeCount({ '2026-12-03': 2 }, '2026-12-04'), 1); // only today counts
  assert.equal(L.badgeCount({ '2026-12-04': 1 }, '2026-12-04'), 0);
  assert.equal(L.badgeCount({ '2026-12-04': 0.1 + 0.2 + 0.7 }, '2026-12-04'), 0); // float noise still counts as met
});

test('badge setting: optional boolean, old exports stay valid', () => {
  const good = mk([], []);
  assert.equal(L.validateBlob(good), null);
  for (const badge of [true, false]) assert.equal(L.validateBlob({ ...good, settings: { ...good.settings, badge } }), null);
  for (const badge of ['yes', 1, null]) assert.match(L.validateBlob({ ...good, settings: { ...good.settings, badge } }), /settings/);
});

test('lookupHits maps an Open Library answer defensively', () => {
  const full = { title: ' The Glass Orchard ', author_name: ['Mira Quell'], first_publish_year: 1998, number_of_pages_median: 312, cover_i: 1001 };
  assert.deepEqual(L.lookupHits({ docs: [full] }), [{ title: 'The Glass Orchard', author: 'Mira Quell', year: 1998, pages: 312, coverId: 1001, edition: null }]);
  // missing or odd fields become empty, several authors join
  assert.deepEqual(L.lookupHits({ docs: [{ title: 'Bare', author_name: ['A. One', 7, 'B. Two'], number_of_pages_median: 0, cover_i: -1, first_publish_year: '1990' }] }),
    [{ title: 'Bare', author: 'A. One, B. Two', year: null, pages: null, coverId: null, edition: null }]);
  // a doc without a title is skipped; at most 8 rows
  assert.equal(L.lookupHits({ docs: [{ author_name: ['X'] }, { title: '  ' }, { title: 42 }, null] }).length, 0);
  assert.equal(L.lookupHits({ docs: Array.from({ length: 12 }, (_, i) => ({ title: 'T' + i })) }).length, 8);
  // malformed answers give no rows
  for (const bad of [null, undefined, 'x', {}, { docs: 'x' }, []]) assert.deepEqual(L.lookupHits(bad), []);
});

test('lookupHits prefers the matched edition; editionPages reads its page count', () => {
  const work = { title: 'The Glass Orchard', author_name: ['Mira Quell'], number_of_pages_median: 400, cover_i: 1001 };
  const ed = { key: '/books/OL123M', title: 'Szklany sad', cover_i: 2002 };
  assert.deepEqual(L.lookupHits({ docs: [{ ...work, editions: { docs: [ed] } }] })[0], { title: 'Szklany sad', author: 'Mira Quell', year: null, pages: 400, coverId: 2002, edition: '/books/OL123M' });
  // an edition without title or cover falls back to the work's; an odd key is dropped
  assert.deepEqual(L.lookupHits({ docs: [{ ...work, editions: { docs: [{ key: '../../evil', title: ' ' }] } }] })[0], { title: 'The Glass Orchard', author: 'Mira Quell', year: null, pages: 400, coverId: 1001, edition: null });
  assert.equal(L.lookupHits({ docs: [{ ...work, editions: { docs: [] } }] })[0].edition, null);
  assert.equal(L.editionPages({ number_of_pages: 408 }), 408);
  for (const bad of [null, {}, { number_of_pages: 0 }, { number_of_pages: '408' }]) assert.equal(L.editionPages(bad), null);
});

test('finishSummary: amount, days start to finish, books that year', () => {
  const b = { id: 'a', title: 'A', author: '', format: 'paper', totalPages: 320, startPage: 20, status: 'finished', startedOn: '2026-11-01', finishedOn: '2026-11-18', statusLog: [], createdOn: '2026-11-01' };
  const other = { ...b, id: 'b', finishedOn: '2026-03-02' }, old = { ...b, id: 'c', finishedOn: '2025-12-30' };
  const s = L.finishSummary({ books: [b, other, old], entries: [] }, b);
  assert.deepEqual(s, { amount: 300, days: 18, year: '2026', count: 2 });
  assert.equal(L.finishSummary({ books: [{ ...b, startedOn: null }], entries: [] }, { ...b, startedOn: null }).days, 1); // no start known
  assert.equal(L.finishSummary({ books: [b], entries: [] }, { ...b, startedOn: '2026-11-18' }).days, 1); // same day
});

test('mergeBlobs: without a base a tie takes the server copy; entries still keep the higher page', () => {
  const bk = (extra = {}) => L.newBook({ id: 'a', title: 'T', author: 'A', format: 'audio', totalPages: 339, createdOn: '2026-11-30', ...extra });
  const settings = L.defaultSettings();
  const local = { version: 2, settings, books: [bk()], entries: [{ bookId: 'a', date: '2026-12-08', page: 202, minutes: null }] };
  const remote = { version: 2, settings: { ...settings, badge: true }, books: [bk({ status: 'finished', finishedOn: '2026-12-10', rating: 4 })],
    entries: [...local.entries, { bookId: 'a', date: '2026-12-10', page: 339, minutes: null }] };
  const { blob, ok } = L.mergeBlobs(null, local, remote);
  assert.ok(ok);
  assert.equal(blob.books[0].status, 'finished');
  assert.equal(blob.books[0].rating, 4);
  assert.equal(blob.settings.badge, true);
  assert.equal(blob.entries.length, 2);
  assert.equal(L.mergeBlobs(local, local, remote).blob.books[0].status, 'finished'); // with a base: only the server changed it
  assert.equal(L.mergeBlobs(remote, local, remote).blob.books[0].status, 'reading'); // with a base: only this device changed it
  // pages that would go backwards (this device still holds a typo the server copy fixed): without a base the server's book
  // and entries are taken whole
  const typo = structuredClone(local); typo.entries.push({ bookId: 'a', date: '2026-12-09', page: 330, minutes: null });
  const fixed = structuredClone(remote); fixed.books[0].finishedOn = '2026-12-11';
  fixed.entries = [...local.entries, ...[['2026-12-09', 316], ['2026-12-10', 325], ['2026-12-11', 339]].map(([date, page]) => ({ bookId: 'a', date, page, minutes: null }))];
  const back = L.mergeBlobs(null, typo, fixed);
  assert.ok(back.ok);
  assert.equal(back.blob.books[0].status, 'finished');
  assert.deepEqual(back.blob.entries.map((e) => e.page), [202, 316, 325, 339]);
});

test('whats-new: unseenChanges', () => {
  const ch = ['2026.12.25', '2026.12.24', '2026.12.23.2', '2026.12.23', '2026.12.22', '2026.12.21', '2026.12.20'].map((version) => ({ version, items: [version] }));
  const v = (list) => list.map((c) => c.version);
  assert.deepEqual(L.unseenChanges(ch, '2026.12.25', true), [], 'already seen');
  assert.deepEqual(v(L.unseenChanges(ch, null, true)), ['2026.12.25'], 'no seen version but books: the newest once');
  assert.deepEqual(L.unseenChanges(ch, null, false), [], 'fresh install: nothing');
  assert.deepEqual(v(L.unseenChanges(ch, '2026.12.23.2', true)), ['2026.12.25', '2026.12.24'], 'everything newer, newest first');
  assert.deepEqual(v(L.unseenChanges(ch, '2026.12.20', true)), ['2026.12.25', '2026.12.24', '2026.12.23.2', '2026.12.23', '2026.12.22'], 'at most 5');
  assert.deepEqual(v(L.unseenChanges(ch, 'gone', false)), ['2026.12.25'], 'a version no longer listed: the newest');
  assert.deepEqual(L.unseenChanges([], null, true), []);
});

test('whats-new: js/changes.js is well formed', () => {
  assert.ok(CHANGES.length > 0, 'at least one version');
  const key = (v) => v.split('.').map(Number);
  const newer = (a, b) => { const x = key(a), y = key(b); for (let i = 0; i < 4; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0); return false; };
  for (const [i, c] of CHANGES.entries()) {
    assert.match(c.version, /^\d{4}\.(0[1-9]|1[0-2])\.(0[1-9]|[12]\d|3[01])(\.[2-9]|\.[1-9]\d+)?$/, 'version YYYY.MM.DD[.N]: ' + c.version);
    assert.ok(Array.isArray(c.items) && c.items.length && c.items.every((s) => typeof s === 'string' && s.trim()), 'items are non-empty sentences: ' + c.version);
    if (i) assert.ok(newer(CHANGES[i - 1].version, c.version), 'newest first, no repeats: ' + CHANGES[i - 1].version + ' before ' + c.version);
  }
});

test('re-read: a new read follows the old one, which stays as it is', () => {
  const a = book({ status: 'finished', finishedOn: '2026-03-10', rating: 4, note: 'n', genre: 'Fantasy', series: { name: 'S', no: 1 }, source: 'Library', cover: 'idb' });
  const d = mk([a], [['a', '2026-03-01', 300], ['a', '2026-03-10', 662]]);
  const r = L.rereadBook(d, a, 'b', T, 'idb');
  const b = r.books[1];
  assert.deepEqual(r.books[0], a);
  assert.deepEqual(r.entries, d.entries);
  assert.deepEqual({ id: b.id, rereadOf: b.rereadOf, status: b.status, startPage: b.startPage, startedOn: b.startedOn, createdOn: b.createdOn, rating: b.rating, note: b.note, cover: b.cover },
    { id: 'b', rereadOf: 'a', status: 'reading', startPage: 0, startedOn: T, createdOn: T, rating: null, note: '', cover: 'idb' });
  assert.deepEqual([b.title, b.totalPages, b.genre, b.series, b.source], ['A', 662, 'Fantasy', { name: 'S', no: 1 }, 'Library']);
  assert.notEqual(b.series, a.series);
  assert.equal(b.target, undefined);
  assert.equal(L.validateBlob(r), null);
});

test('re-read: reads of a book, oldest first; a missing middle read or a cycle does not break it', () => {
  const a = book({ status: 'finished', finishedOn: '2026-03-10' });
  const b = book({ id: 'b', status: 'finished', finishedOn: '2026-06-10', rereadOf: 'a', createdOn: '2026-05-01' });
  const c = book({ id: 'c', rereadOf: 'b', createdOn: '2026-05-01' }); // same day as b: order follows the links
  const x = book({ id: 'x', title: 'X' });
  const d = mk([c, x, b, a], []);
  assert.deepEqual(L.readsOf(d, a).map((r) => r.id), ['a', 'b', 'c']);
  assert.deepEqual(L.readsOf(d, c).map((r) => r.id), ['a', 'b', 'c']);
  assert.deepEqual(L.readsOf(d, x).map((r) => r.id), ['x']);
  // b deleted without relinking: c starts its own line
  assert.deepEqual(L.readsOf(mk([a, c], []), c).map((r) => r.id), ['c']);
  // a cycle from a hand-edited file ends
  const p = book({ id: 'p', rereadOf: 'q' }), q = book({ id: 'q', rereadOf: 'p' });
  assert.equal(L.readsOf(mk([p, q], []), p).length, 1);
});

test('re-read: offered on the newest Read or DNF read only', () => {
  const st = (status, extra = {}) => book({ status, finishedOn: status === 'finished' ? '2026-03-10' : null, ...extra });
  for (const s of ['finished', 'dnf']) assert.equal(L.canReread(mk([st(s)], []), st(s)), true, s);
  for (const s of ['reading', 'paused', 'toread']) assert.equal(L.canReread(mk([st(s)], []), st(s)), false, s);
  const a = st('finished'), b = book({ id: 'b', rereadOf: 'a' });
  assert.equal(L.canReread(mk([a, b], []), a), false);
});

test('re-read: rereadOf in a saved book', () => {
  const good = mk([book(), book({ id: 'b', rereadOf: 'a' }), book({ id: 'c', rereadOf: 'gone' })], []);
  assert.equal(L.validateBlob(good), null);
  for (const v of ['', 5, null]) assert.match(L.validateBlob(mk([book({ rereadOf: v })], [])), /invalid book/, String(v));
});
