// Pure functions only: no DOM, no storage, no clock. "today" always comes in as an argument.
// Dates are local calendar dates as 'YYYY-MM-DD' strings; math goes through UTC to dodge DST.

export const NOON_CUTOFF = 12; // ponytail: guessed cutoff for preselecting Yesterday, tune after a week of real use
export const STATUSES = ['reading', 'finished', 'abandoned'];
const DATE_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const isDate = (s) => typeof s === 'string' && DATE_RE.test(s) && !Number.isNaN(Date.parse(s));
const isInt = Number.isInteger;

const pad = (n) => String(n).padStart(2, '0');
export const localDate = (now) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
export const addDays = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);
export const diffDays = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
export const weekStart = (date) => addDays(date, -((new Date(date).getUTCDay() + 6) % 7)); // Monday
export const preselectDate = (today, hour, cutoff = NOON_CUTOFF) => (hour < cutoff ? addDays(today, -1) : today);

// --- reading log ---

export const entriesOf = (data, bookId) =>
  data.entries.filter((e) => e.bookId === bookId).sort((a, b) => a.date.localeCompare(b.date));

export const currentPage = (data, book) => entriesOf(data, book.id).at(-1)?.page ?? book.startPage;

// [{date, page, read}] for one book, oldest first
export const bookLog = (data, book) => {
  let prev = book.startPage;
  return entriesOf(data, book.id).map((e) => {
    const read = e.page - prev;
    prev = e.page;
    return { date: e.date, page: e.page, read };
  });
};

// {date: pages read across all books, whatever their status}
export const pagesByDay = (data) => {
  const days = {};
  for (const book of data.books) for (const r of bookLog(data, book)) days[r.date] = (days[r.date] || 0) + r.read;
  return days;
};

export const pageBounds = (data, book, date) => {
  const es = entriesOf(data, book.id);
  const prev = es.filter((e) => e.date < date).at(-1);
  const next = es.find((e) => e.date > date);
  return { min: prev?.page ?? book.startPage, max: Math.min(next?.page ?? Infinity, book.totalPages) };
};

// null when fine, otherwise a message for the reader
export const validatePage = (data, book, date, page, today) => {
  if (!isDate(date) || date > today) return 'Pick today or an earlier date.';
  if (!isInt(page)) return 'Enter a whole page number.';
  const { min, max } = pageBounds(data, book, date);
  if (page < min || page > max)
    return min === max ? `Page must be ${min} for that day.` : `Page must be between ${min} and ${max} for that day.`;
  return null;
};

// page shown in the log sheet before the reader changes anything: that day's entry, else the page before it
export const prefillPage = (data, book, date) =>
  entriesOf(data, book.id).find((e) => e.date === date)?.page ?? pageBounds(data, book, date).min;

// save several books for one day: all valid changes, or nothing and {errors: {bookId: message}}
export const applyLog = (data, date, values, today) => {
  const errors = {}, changed = [];
  for (const [id, page] of Object.entries(values)) {
    const book = data.books.find((b) => b.id === id);
    if (!book || page === prefillPage(data, book, date)) continue;
    const err = validatePage(data, book, date, page, today);
    if (err) errors[id] = err;
    else changed.push([id, page]);
  }
  if (Object.keys(errors).length) return { errors };
  let next = data;
  for (const [id, page] of changed) next = upsertEntry(next, id, date, page);
  return { data: next, changed: changed.map(([id]) => id) };
};

export const upsertEntry = (data, bookId, date, page) => ({
  ...data,
  entries: [...data.entries.filter((e) => !(e.bookId === bookId && e.date === date)), { bookId, date, page }],
});

// --- streaks ---

const countingDays = (days) => Object.keys(days).filter((d) => days[d] > 0).sort();

// Grace: a run ending the day before yesterday is still alive (the reader logs last night's reading the next day).
export const currentStreak = (days, today) => {
  const c = countingDays(days).filter((d) => d <= today);
  const last = c.at(-1);
  if (!last || last < addDays(today, -2)) return { count: 0, nudge: false };
  let n = 1;
  while (c.at(-1 - n) === addDays(last, -n)) n++;
  return { count: n, nudge: last === addDays(today, -2) };
};

export const longestStreak = (days) => {
  let best = 0, run = 0, prev = null;
  for (const d of countingDays(days)) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
};

// --- stats ---

export const totals = (days, today) => {
  const from = weekStart(today), month = today.slice(0, 7), year = today.slice(0, 4);
  const t = { today: days[today] || 0, week: 0, month: 0, year: 0, all: 0 };
  for (const [d, n] of Object.entries(days)) {
    t.all += n;
    if (d >= from && d <= today) t.week += n;
    if (d.startsWith(month)) t.month += n;
    if (d.startsWith(year)) t.year += n;
  }
  return t;
};

// counting days this calendar year; never resets with the streak
export const daysReadInYear = (days, today) =>
  Object.keys(days).filter((d) => days[d] > 0 && d.startsWith(today.slice(0, 4)) && d <= today).length;

// [{from, pages}] per Monday-to-Sunday week, oldest first, the last one is this week
export const weeklyTotals = (days, today, n = 12) => {
  const start = weekStart(today);
  return Array.from({ length: n }, (_, i) => {
    const from = addDays(start, (i - n + 1) * 7), to = addDays(from, 6);
    let pages = 0;
    for (const [d, p] of Object.entries(days)) if (d >= from && d <= to) pages += p;
    return { from, pages };
  });
};

export const weekdayIndex = (date) => (new Date(date).getUTCDay() + 6) % 7; // Monday = 0

export const addMonths = (month, n) => { // 'YYYY-MM'
  const [y, m] = month.split('-').map(Number), i = y * 12 + m - 1 + n;
  return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`;
};

// every day of a month (default: today's): [{date, pages, future}]
export const monthDays = (days, today, month = today.slice(0, 7)) => {
  const out = [];
  for (let d = month + '-01'; d.slice(0, 7) === month; d = addDays(d, 1))
    out.push({ date: d, pages: days[d] || 0, future: d > today });
  return out;
};

// pages a day in this book over the last `window` days (today included)
export const pace = (data, book, today, window = 14) => {
  const from = addDays(today, 1 - window);
  return bookLog(data, book).filter((r) => r.date >= from && r.date <= today).reduce((n, r) => n + r.read, 0) / window;
};

export const ESTIMATE_MAX_DAYS = 60; // ponytail: beyond this an estimate says nothing useful
export const ESTIMATE_MIN_READING_DAYS = 3; // fewer days in the window is too little to project from

// {days, date} until the last page at the recent pace, or null when there is too little to go on
export const estimatedFinish = (data, book, today, window = 14) => {
  const from = addDays(today, 1 - window);
  const readingDays = bookLog(data, book).filter((r) => r.date >= from && r.date <= today && r.read > 0).length;
  const left = book.totalPages - currentPage(data, book), p = pace(data, book, today, window);
  if (left <= 0 || p <= 0 || readingDays < ESTIMATE_MIN_READING_DAYS) return null;
  const days = Math.ceil(left / p);
  return days > ESTIMATE_MAX_DAYS ? null : { days, date: addDays(today, days) };
};

// numbers for the finish recap
export const finishStats = (data, book, finishedOn) => {
  const log = bookLog(data, book).filter((r) => r.date <= finishedOn);
  const startedOn = log[0]?.date ?? book.createdOn;
  const days = Math.max(1, diffDays(startedOn, finishedOn) + 1);
  const pages = book.totalPages - book.startPage;
  const reading = log.filter((r) => r.read > 0);
  const best = reading.reduce((b, r) => (r.read > (b?.read ?? 0) ? r : b), null);
  const nth = data.books.filter((b) => b.id !== book.id && b.status === 'finished' && b.finishedOn?.startsWith(finishedOn.slice(0, 4))).length + 1;
  return { startedOn, days, pages, perDay: Math.round(pages / days), best, readingDays: reading.length, nth };
};

// books finished in `year`: count, pages, average rating (null when none rated)
export const yearSummary = (data, year) => {
  const done = data.books.filter((b) => b.status === 'finished' && b.finishedOn?.startsWith(year));
  const rated = done.filter((b) => b.rating);
  return {
    count: done.length,
    pages: done.reduce((n, b) => n + b.totalPages - b.startPage, 0),
    rating: rated.length ? Math.round((10 * rated.reduce((n, b) => n + b.rating, 0)) / rated.length) / 10 : null,
  };
};

// ponytail: 8 fixed cover colours picked by a title hash; real covers come with link import
const COVERS = ['#2f4f6f', '#3d6b6b', '#6e4a87', '#1f6f8b', '#8c5a2b', '#a8433f', '#2d3a6b', '#4f6b3a'];
export const coverColor = (title) => {
  let h = 0;
  for (const ch of String(title)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return COVERS[h % COVERS.length];
};

export const lastDays = (days, today, n = 30) =>
  Array.from({ length: n }, (_, i) => addDays(today, i - n + 1)).map((date) => ({ date, pages: days[date] || 0 }));

// --- library ---

// null when fine, otherwise a message. minTotal: highest page already logged (when editing).
export const validateBook = ({ title, totalPages, startPage = 0 }, minTotal = 0) => {
  if (typeof title !== 'string' || !title.trim()) return 'Enter a title.';
  if (!isInt(totalPages) || totalPages <= 0) return 'Enter the total number of pages.';
  if (!isInt(startPage) || startPage < 0 || startPage > totalPages) return 'Current page must be between 0 and total pages.';
  if (totalPages < minTotal) return `Total pages cannot be below page ${minTotal}, which is already logged.`;
  return null;
};

const lastLogged = (data, book) => entriesOf(data, book.id).at(-1)?.date ?? '';

// books in progress, most recently logged first
export const readingBooks = (data) =>
  data.books
    .filter((b) => b.status === 'reading')
    .sort((a, b) => lastLogged(data, b).localeCompare(lastLogged(data, a)) || b.createdOn.localeCompare(a.createdOn));

// [{year, books: [{book, startedOn, days}]}], newest finish first
export const shelf = (data) => {
  const groups = [];
  const finished = data.books.filter((b) => b.status === 'finished').sort((a, b) => b.finishedOn.localeCompare(a.finishedOn));
  for (const book of finished) {
    const year = book.finishedOn.slice(0, 4);
    if (groups.at(-1)?.year !== year) groups.push({ year, books: [] });
    const startedOn = entriesOf(data, book.id)[0]?.date ?? book.createdOn;
    groups.at(-1).books.push({ book, startedOn, days: Math.max(1, diffDays(startedOn, book.finishedOn) + 1) });
  }
  return groups;
};

// --- backup reminder ---

export const BACKUP_MAX_DAYS = 30; // ponytail: tunable; remind once the last export is older than this
export const BACKUP_MIN_READING_DAYS = 7; // never exported: stay quiet during the first week of use

// {due, days}: days since the last export (null when never exported)
export const backupDue = (lastExport, days, today) => {
  if (lastExport) {
    const n = diffDays(lastExport, today);
    return { due: n > BACKUP_MAX_DAYS, days: n };
  }
  return { due: Object.values(days).filter((n) => n > 0).length >= BACKUP_MIN_READING_DAYS, days: null };
};

// --- milestones: derived, never stored ---

const STREAK_STEPS = [7, 30, 100, 365], BOOK_STEPS = [10, 25, 50], PAGE_STEP = 1000;
const RANK = { books: 3, streak: 2, pages: 1 };

// keys of every milestone reached now: 'streak:30', 'pages:2000', 'books:2026:10'
export const milestones = (data, today) => {
  const days = pagesByDay(data), out = new Set(), year = today.slice(0, 4);
  const streak = currentStreak(days, today).count;
  for (const n of STREAK_STEPS) if (streak >= n) out.add('streak:' + n);
  const total = Object.values(days).reduce((a, b) => a + b, 0);
  for (let p = PAGE_STEP; p <= total; p += PAGE_STEP) out.add('pages:' + p);
  const books = data.books.filter((b) => b.status === 'finished' && b.finishedOn?.startsWith(year)).length;
  for (const n of BOOK_STEPS) if (books >= n) out.add(`books:${year}:${n}`);
  return out;
};

// the biggest milestone in `after` that was not in `before`, or null
export const crossed = (before, after) => {
  const key = (k) => [RANK[k.split(':')[0]], Number(k.split(':').at(-1))];
  return [...after].filter((k) => !before.has(k)).sort((a, b) => key(b)[0] - key(a)[0] || key(b)[1] - key(a)[1])[0] ?? null;
};

// --- backup ---

// null when the blob is a valid export, otherwise why not
export const validateBlob = (x) => {
  if (!x || typeof x !== 'object' || x.version !== 1) return 'Not a Reading Tracker export (wrong version).';
  if (!Array.isArray(x.books) || !Array.isArray(x.entries)) return 'Export is missing books or entries.';
  const books = new Map();
  for (const b of x.books) {
    const ok = b && typeof b.id === 'string' && b.id && !books.has(b.id) && !validateBook(b) &&
      STATUSES.includes(b.status) && isDate(b.createdOn) &&
      (b.status === 'finished' ? isDate(b.finishedOn) : b.finishedOn == null || isDate(b.finishedOn)) &&
      (b.rating == null || (isInt(b.rating) && b.rating >= 1 && b.rating <= 5));
    if (!ok) return 'Export contains an invalid book.';
    books.set(b.id, b);
  }
  const seen = new Set();
  for (const e of x.entries) {
    const b = e && books.get(e.bookId);
    if (!b || !isDate(e.date) || !isInt(e.page) || e.page < b.startPage || e.page > b.totalPages || seen.has(e.bookId + e.date))
      return 'Export contains an invalid entry.';
    seen.add(e.bookId + e.date);
  }
  for (const b of books.values()) if (bookLog(x, b).some((r) => r.read < 0)) return 'Export contains entries that go backwards.';
  return null;
};
