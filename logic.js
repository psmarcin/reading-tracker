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
  const from = weekStart(today), month = today.slice(0, 7);
  const t = { today: days[today] || 0, week: 0, month: 0, all: 0 };
  for (const [d, n] of Object.entries(days)) {
    t.all += n;
    if (d >= from && d <= today) t.week += n;
    if (d.startsWith(month)) t.month += n;
  }
  return t;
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
