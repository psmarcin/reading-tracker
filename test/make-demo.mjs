// Example data in the current (version 2) format, relative to a given day, to showcase the app.
// Usage: node test/make-demo.mjs <YYYY-MM-DD> <out.json>
//   node test/make-demo.mjs 2026-12-02 docs/demo/reading-tracker-demo.json
// What it holds: paperback, e-book and audiobook books; Reading, Read, a paused book that is due back today and a
// DNF book; minutes on entries; one goal change; a goal-met streak of 29 days ending yesterday (logging today makes
// 30); nine books finished this year and one, Reading, a few pages from the end (finishing it makes the tenth).
import { writeFileSync } from 'node:fs';
import * as L from '../js/logic.js';

const [today, outPath] = process.argv.slice(2);
if (!/^\d{4}-\d{2}-\d{2}$/.test(today ?? '') || !outPath) {
  console.error('usage: node test/make-demo.mjs <YYYY-MM-DD> <out.json>');
  process.exit(2);
}
const add = (n) => L.addDays(today, n);
const year = today.slice(0, 4);
const GOAL_FROM = add(-60), GOAL = { pages: 12, minutes: 12 }; // the one goal change: from 10/10 to 12/12

let seed = 42; // deterministic: the same day always gives the same file
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// [id, title, author, format, total (pages, or minutes for audio), extra]
const BOOKS = {
  stol: ['Sto lat samotności', 'Gabriel García Márquez', 'paper', 416, { genre: 'Realizm magiczny' }],
  hobb: ['Hobbit, czyli tam i z powrotem', 'J.R.R. Tolkien', 'ebook', 320, { genre: 'Fantasy', series: { name: 'Śródziemie', no: 1 } }],
  hail: ['Projekt Hail Mary', 'Andy Weir', 'paper', 496, { genre: 'Sci-fi', source: 'Biblioteka' }],
  pira: ['Piranesi', 'Susanna Clarke', 'ebook', 272, { genre: 'Fantasy' }],
  bibl: ['Biblioteka o Północy', 'Matt Haig', 'audio', 500, { genre: 'Powieść' }],
  alge: ['Kwiaty dla Algernona', 'Daniel Keyes', 'ebook', 312, { genre: 'Sci-fi' }],
  chem: ['Lekcje chemii', 'Bonnie Garmus', 'audio', 690, { genre: 'Powieść' }],
  mist: ['Mistrz i Małgorzata', 'Michaił Bułhakow', 'paper', 480, { genre: 'Klasyka' }],
  orwe: ['Rok 1984', 'George Orwell', 'paper', 352, { genre: 'Dystopia' }],
  pach: ['Pachnidło', 'Patrick Süskind', 'ebook', 272, { genre: 'Powieść' }],
  ksia: ['Mały Książę', 'Antoine de Saint-Exupéry', 'paper', 96, { genre: 'Klasyka' }],
  wied: ['Ostatnie życzenie', 'Andrzej Sapkowski', 'ebook', 332, { genre: 'Fantasy', series: { name: 'Wiedźmin', no: 1 }, note: 'Prawie na końcu.' }],
  klar: ['Klara i Słońce', 'Kazuo Ishiguro', 'paper', 352, { genre: 'Sci-fi', source: 'Księgarnia' }],
  dune: ['Diuna', 'Frank Herbert', 'audio', 1230, { genre: 'Sci-fi', series: { name: 'Diuna', no: 1 } }],
  nawy: ['Atomowe nawyki', 'James Clear', 'paper', 320, { genre: 'Rozwój osobisty' }],
  ulis: ['Ulisses', 'James Joyce', 'paper', 830, { genre: 'Klasyka' }],
};
const mkBook = (id) => {
  const [title, author, format, totalPages, extra] = BOOKS[id];
  return L.newBook({ id, title, author, format, totalPages, createdOn: add(-1), ...extra });
};
const lastYear = (m, d) => (Number(year) - 1) + '-' + m + '-' + d;
const FINISHED_THIS_YEAR = ['hail', 'pira', 'bibl', 'alge', 'chem', 'mist', 'orwe', 'pach', 'ksia'];
const RATINGS = { stol: 4, hobb: 5, hail: 5, pira: 4.75, bibl: 3.5, alge: 5, chem: 4, mist: 4.25, orwe: 5, pach: 4, ksia: 5 };

const books = Object.keys(BOOKS).map(mkBook);
const book = (id) => books.find((b) => b.id === id);
const entries = [], page = {};
// log `read` more pages (or minutes of audio) of a book on a day; minutes spent are what the reader would have noted
function log(id, date, read, withMinutes = true) {
  const b = book(id);
  page[id] = Math.min(b.totalPages, (page[id] ?? b.startPage) + read);
  const done = page[id] - (entries.findLast((e) => e.bookId === id)?.page ?? b.startPage);
  const minutes = b.format === 'audio' ? Math.round(done / 1.25) : withMinutes ? Math.round(done * 2.2 + rnd() * 6) : null;
  entries.push({ bookId: id, date, page: page[id], minutes });
  return page[id] >= b.totalPages;
}
// n whole amounts that add up to total, each within about 30% of the mean
function split(total, n) {
  const w = Array.from({ length: n }, () => 0.7 + rnd() * 0.6), sum = w.reduce((a, b) => a + b, 0);
  const out = w.map((x) => Math.floor((total * x) / sum));
  out[n - 1] += total - out.reduce((a, b) => a + b, 0);
  return out;
}

// Ulysses: a brave start two months ago, dropped three days later
log('ulis', add(-62), 31); log('ulis', add(-61), 43);

// phase 1: the nine books of the year, one after another, on most days
const p1 = [];
for (let d = year + '-01-03'; d <= add(-40); d = L.addDays(d, 1)) if (rnd() > 0.12) p1.push(d);
if (p1.length < 120) throw new Error('pick a day later in the year: nine finished books need room before it');
const finishedOn = {};
const total = FINISHED_THIS_YEAR.reduce((n, id) => n + book(id).totalPages, 0);
for (let factor = 1; Object.keys(finishedOn).length < FINISHED_THIS_YEAR.length; factor += 0.02) {
  entries.length = 0; for (const k of Object.keys(page)) delete page[k]; for (const k of Object.keys(finishedOn)) delete finishedOn[k];
  seed = 42; log('ulis', add(-62), 31); log('ulis', add(-61), 43);
  let q = 0;
  for (const date of p1) {
    if (q >= FINISHED_THIS_YEAR.length) break;
    const id = FINISHED_THIS_YEAR[q];
    if (log(id, date, Math.max(6, Math.round((total / p1.length) * factor * (0.55 + rnd() * 0.9))), q % 3 !== 2)) { finishedOn[id] = date; q++; }
  }
  if (factor > 3) throw new Error('could not fit nine books before ' + add(-40));
}

// phase 2: Atomic Habits for a week, then paused on the one day under the goal (30 days ago), due back today
split(140, 7).forEach((n, i) => log('nawy', add(-37 + i), n));
log('nawy', add(-30), 5); // 5 pages in 5 minutes: 50% of the old goal, below the new one, so the streak starts after it
entries.at(-1).minutes = 5;

// phase 3: the streak. 29 days ending yesterday, each day meets the goal; three books in turn.
// The e-book gets six more days just before the streak and ends 15 pages from the end.
const WIED_LEFT = 15, wiedTotal = book('wied').totalPages - WIED_LEFT;
const wied = split(wiedTotal, 16), klar = split(214, 10), dune = split(324, 9);
for (let i = 0; i < 6; i++) log('wied', add(-36 + i), wied[i]);
for (let i = 0; i < 29; i++) {
  const date = add(-29 + i), k = Math.floor(i / 3);
  if (i % 3 === 0) log('wied', date, wied[6 + k]);
  else if (i % 3 === 1) log('klar', date, klar[k], i % 4 !== 1);
  else log('dune', date, dune[k]);
}

for (const b of books) {
  const first = entries.find((e) => e.bookId === b.id)?.date;
  if (first) Object.assign(b, { startedOn: first, createdOn: L.addDays(first, -1) });
}
book('stol').createdOn = lastYear('10', '01'); book('hobb').createdOn = lastYear('12', '05');
let data = { version: 2, settings: { ...L.defaultSettings(), goals: [{ from: null, pages: 10, minutes: 10 }, { from: GOAL_FROM, ...GOAL }] }, books, entries: [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.bookId.localeCompare(b.bookId)) };
data = L.setStatus(data, 'stol', 'finished', lastYear('11', '20'));
data = L.setStatus(data, 'hobb', 'finished', lastYear('12', '28'));
for (const id of FINISHED_THIS_YEAR) data = L.setStatus(data, id, 'finished', finishedOn[id]);
data = L.setStatus(data, 'nawy', 'paused', add(-30), today);
data = L.setStatus(data, 'ulis', 'dnf', add(-58));
data = { ...data, books: data.books.map((b) => (b.id in RATINGS ? { ...b, rating: RATINGS[b.id] } : b)) };

// --- checks: the file must show what it promises ---
const must = (cond, msg) => { if (!cond) throw new Error('demo data: ' + msg); };
const err = L.validateBlob(data);
must(!err, err);
const progress = L.dayProgress(data);
must(L.currentStreak(progress, today).count === 29 && !L.isMet(progress[add(-30)] ?? 0) && !progress[today], 'streak is not 29 days ending yesterday');
must(L.yearSummary(data, year).count === 9, 'not 9 books finished this year');
const wiedBook = data.books.find((b) => b.id === 'wied');
must(L.currentPage(data, wiedBook) === wiedBook.totalPages - WIED_LEFT, 'e-book is not ' + WIED_LEFT + ' pages from the end');
must(new Set(data.books.map((b) => b.format)).size === 3, 'formats');
must(['reading', 'finished', 'paused', 'dnf'].every((s) => data.books.some((b) => b.status === s)), 'statuses');
must(L.returnPaused(data, today).returned.join() === 'nawy', 'paused book is not due today');
const afterLog = L.logEntry(data, 'klar', today, L.currentPage(data, book('klar')) + 20, 25);
must(L.crossed(L.milestones(data, today), L.milestones(afterLog, today)) === 'day:' + today && L.currentStreak(L.dayProgress(afterLog), today).count === 30, 'logging today does not reach 30 days'); // the day card carries the 30-day line
const afterFinish = L.setStatus(L.logEntry(afterLog, 'wied', today, wiedBook.totalPages, 20), 'wied', 'finished', today);
must(L.crossed(L.milestones(afterLog, today), L.milestones(afterFinish, today)) === 'books:' + year + ':10', 'finishing does not give the 10th book');

writeFileSync(outPath, JSON.stringify(data, null, 2) + '\n');
console.log(JSON.stringify({
  wrote: outPath, books: data.books.length, entries: data.entries.length, streak: L.currentStreak(progress, today), longest: L.longestStreak(progress),
  daysThisYear: L.daysReadInYear(progress, today), year: L.yearSummary(data, year),
  reading: L.readingBooks(data).map((b) => b.title + ' ' + L.currentPage(data, b) + '/' + b.totalPages),
}, null, 1));
