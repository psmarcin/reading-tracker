// Pure functions only: no DOM, no storage, no clock. "today" always comes in as an argument.
// Dates are local calendar dates as 'YYYY-MM-DD' strings; math goes through UTC to dodge DST.

export const NOON_CUTOFF = 12; // ponytail: guessed cutoff for preselecting Yesterday, tune after a week of real use
// Data format version 2 (see CLAUDE.md). Field names are kept for audiobooks: `totalPages` and `page` then hold MINUTES
// (book length, position reached), `read` is minutes listened, and entry `minutes` is time actually spent.
export const STATUSES = ['reading', 'finished', 'paused', 'dnf', 'toread']; // 'finished' is shown as "Read", 'dnf' as "DNF", 'toread' as "To read"
export const FORMATS = ['paper', 'ebook', 'audio'];
const DATE_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const isDate = (s) => typeof s === 'string' && DATE_RE.test(s) && !Number.isNaN(Date.parse(s));
const isInt = Number.isInteger;

const pad = (n) => String(n).padStart(2, '0');
export const localDate = (now) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
export const addDays = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);
export const diffDays = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
export const weekStart = (date) => addDays(date, -((new Date(date).getUTCDay() + 6) % 7)); // Monday
// Yesterday even when it already has an entry: a session before bed is often logged only the next morning
export const preselectDate = (today, hour) => (hour < NOON_CUTOFF ? addDays(today, -1) : today);

// --- data shape ---

export const defaultSettings = () => ({
  goals: [{ from: null, pages: 10, minutes: 10 }],
  shortcuts: { book: [10, 25], audio: [15, 30] },
});
// the reader's theme choice; a settings object without one (older data and exports) means 'system'
export const THEMES = ['system', 'light', 'dark'];
export const themeOf = (settings) => settings.theme ?? 'system';
// base text size from the phone's body text size: the iPhone default (17 px) gives 16, kept within 16..20
export const baseFontPx = (bodyPx) => (Number.isFinite(bodyPx) ? Math.min(20, Math.max(16, (bodyPx * 16) / 17)) : 16);
export const emptyData = () => ({ version: 2, settings: defaultSettings(), books: [], entries: [] });

// a complete v2 book from the few fields a form knows; `id` and `createdOn` are required
export const newBook = (fields) => ({
  author: '', format: 'paper', startPage: 0, status: 'reading', pausedUntil: null, statusLog: [], startedOn: null, finishedOn: null,
  rating: null, note: '', genre: '', series: null, source: '', cover: null, ...fields,
});

// --- reading log ---

export const entriesOf = (data, bookId) =>
  data.entries.filter((e) => e.bookId === bookId).sort((a, b) => a.date.localeCompare(b.date));

export const currentPage = (data, book) => entriesOf(data, book.id).at(-1)?.page ?? book.startPage;

// [{date, page, read, minutes}] for one book, oldest first
export const bookLog = (data, book) => {
  let prev = book.startPage;
  return entriesOf(data, book.id).map((e) => {
    const read = e.page - prev;
    prev = e.page;
    return { date: e.date, page: e.page, read, minutes: e.minutes ?? null };
  });
};

// {date: pages read across all books, whatever their status}. Audiobooks are not pages: their minutes stay out.
export const pagesByDay = (data) => {
  const days = {};
  for (const book of data.books.filter((b) => b.format !== 'audio')) for (const r of bookLog(data, book)) days[r.date] = (days[r.date] || 0) + r.read;
  return days;
};

// what counted on a day, for display: pages of paper and e-books, minutes of audiobooks (entry minutes, else the position change)
export const countedOn = (data, date) => {
  const c = { pages: 0, audioMinutes: 0 };
  for (const book of data.books)
    for (const r of bookLog(data, book).filter((x) => x.date === date)) {
      if (book.format === 'audio') c.audioMinutes += r.minutes ?? r.read;
      else c.pages += r.read;
    }
  return c;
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

// minutes to prefill in the log window for a typed position: audiobooks = change in position, other books =
// pages read x the book's own pace once known; null otherwise. Counted from where the day starts (prefillPage).
export const prefillMinutes = (data, book, date, position) => {
  const read = position - prefillPage(data, book, date);
  if (!isInt(read) || read <= 0) return null;
  if (book.format === 'audio') return read;
  const pace = minutesPerUnit(data, book);
  return pace == null ? null : Math.round(read * pace) || null;
};

// reading timer: whole minutes since the stored start, at least 1 (the clock is passed in)
// pause: the timer stops at pausedAt; resume moves start forward by the paused span, so paused time never counts
export const timerEnd = (t, now) => t.pausedAt ?? now;
export const pauseTimer = (t, now) => (t.pausedAt == null ? { ...t, pausedAt: now } : t);
export const resumeTimer = (t, now) => (t.pausedAt == null ? t : { bookId: t.bookId, start: t.start + Math.max(0, now - t.pausedAt) });
export const timerMinutes = (start, now) => Math.max(1, Math.round((now - start) / 60000));
// elapsed time as m:ss, or h:mm:ss from an hour
export const clockText = (start, now) => {
  const s = Math.max(0, Math.floor((now - start) / 1000)), h = Math.floor(s / 3600), p = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}` : `${Math.floor(s / 60)}:${p(s % 60)}`;
};

// a log shortcut: add `step` to the position (typed one, else the current one), kept inside {min, max}
export const applyShortcut = (position, step, { min, max }) => Math.min(max, Math.max(min, position + step));

const withEntry = (data, entry) => ({
  ...data,
  entries: [...data.entries.filter((e) => !(e.bookId === entry.bookId && e.date === entry.date)), entry],
});

// save: one entry per book per date; the latest position wins, minutes add up (null + n = n)
export const logEntry = (data, bookId, date, page, minutes = null) => {
  const old = data.entries.find((e) => e.bookId === bookId && e.date === date);
  const sum = old?.minutes == null ? minutes : minutes == null ? old.minutes : old.minutes + minutes;
  return withEntry(data, { bookId, date, page, minutes: sum ?? null });
};

// edit: position and minutes are set exactly as given
export const editEntry = (data, bookId, date, page, minutes = null) => withEntry(data, { bookId, date, page, minutes });

export const deleteEntry = (data, bookId, date) => ({ ...data, entries: data.entries.filter((e) => !(e.bookId === bookId && e.date === date)) });

// --- statuses ---

const logStatus = (book, status, on, until) => ({
  ...book,
  status,
  pausedUntil: status === 'paused' ? until ?? null : null,
  finishedOn: status === 'finished' ? on : null,
  startedOn: status === 'reading' && book.status === 'toread' && !book.startedOn ? on : book.startedOn, // Start on a To read book
  statusLog: [...book.statusLog, until ? { status, on, until } : { status, on }],
});

export const setStatus = (data, bookId, status, today, until = null) => ({
  ...data,
  books: data.books.map((b) => (b.id === bookId ? logStatus(b, status, today, until) : b)),
});

// end of a pause from `today`: 'week' = 7 days, 'month' = same day next month (clamped to month end)
export const pauseEnd = (today, kind) => {
  if (kind === 'week') return addDays(today, 7);
  const m = addMonths(today.slice(0, 7), 1), last = addDays(addMonths(m, 1) + '-01', -1).slice(8);
  return m + '-' + String(Math.min(Number(today.slice(8)), Number(last))).padStart(2, '0');
};

// paused books whose date has come are reading again: {data, returned: [bookId]}
export const returnPaused = (data, today) => {
  const returned = data.books.filter((b) => b.status === 'paused' && b.pausedUntil && b.pausedUntil <= today).map((b) => b.id);
  if (!returned.length) return { data, returned };
  return { data: { ...data, books: data.books.map((b) => (returned.includes(b.id) ? logStatus(b, 'reading', today) : b)) }, returned };
};

// --- daily goal ---

// the goal that applied on `date`: the latest one that started on or before it
export const goalOn = (settings, date) => settings.goals.filter((g) => g.from == null || g.from <= date).at(-1) ?? settings.goals[0];

// change the goal from `today` on; a change made twice the same day replaces the first
export const setGoal = (settings, today, pages, minutes) => ({
  ...settings,
  goals: [...settings.goals.filter((g) => g.from !== today), { from: today, pages, minutes }],
});

// one entry's share of the goal (1 = met). `read` is the change in position, `entry.minutes` the time spent.
// Pages and minutes are never added; whichever is closer counts. Audiobooks count by minutes only.
export const entryProgress = (entry, read, book, goal) => {
  const minutes = entry.minutes ?? null;
  if (book.format === 'audio') return (minutes ?? read) / goal.minutes;
  return Math.max(read / goal.pages, (minutes ?? 0) / goal.minutes);
};

// {date: fraction of that day's goal}, all books, whatever their status
export const dayProgress = (data) => {
  const days = {};
  for (const book of data.books)
    for (const r of bookLog(data, book)) days[r.date] = (days[r.date] || 0) + entryProgress(r, r.read, book, goalOn(data.settings, r.date));
  return days;
};

export const isMet = (progress) => progress >= 1 - 1e-9; // fractions of tenths add up with float noise

// app icon badge: 1 while today's goal is not met, else 0. `days` is dayProgress(data).
export const badgeCount = (days, today) => (isMet(days[today] || 0) ? 0 : 1);

// --- streaks ---

// `days` is dayProgress(data): a date counts when its goal is met
const countingDays = (days) => Object.keys(days).filter((d) => isMet(days[d])).sort();

// Grace: a run ending the day before yesterday is still alive (the reader logs last night's reading the next day).
export const currentStreak = (days, today) => {
  const c = countingDays(days).filter((d) => d <= today);
  const last = c.at(-1);
  if (!last || last < addDays(today, -2)) return { count: 0, nudge: false };
  let n = 1;
  while (c.at(-1 - n) === addDays(last, -n)) n++;
  return { count: n, nudge: last === addDays(today, -2) };
};

// what is still needed today, as { state, pages, minutes }: 'met' (today's goal is done), 'keep' (the run ends yesterday),
// 'nudge' (the run ends the day before yesterday: reading today only starts a new run), 'start' (no run).
// `goal` is dayProgress(data), `streak` the currentStreak result, `goalToday` the goal in force today.
// Pages and minutes are alternatives (a day counts the larger share), so both are given, rounded up.
export const streakNeed = (goal, streak, goalToday, today) => {
  const p = goal[today] || 0;
  if (isMet(p)) return { state: 'met', pages: 0, minutes: 0 };
  const share = 1 - p, up = (n) => Math.ceil(n - 1e-9);
  return {
    state: streak.count === 0 ? 'start' : streak.nudge ? 'nudge' : 'keep',
    pages: up(share * goalToday.pages), minutes: up(share * goalToday.minutes),
  };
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

// goal-met days this calendar year; never resets with the streak
export const daysReadInYear = (days, today) =>
  countingDays(days).filter((d) => d.startsWith(today.slice(0, 4)) && d <= today).length;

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

// the month as Monday-first weeks of 7 places: null (padding) or {date, state: 'met'|'some'|'none'|'future', today}
// `goal` is dayProgress(data); 'some' is progress above 0 and under the goal
export const calendarWeeks = (goal, month, today) => {
  const cells = Array(weekdayIndex(month + '-01')).fill(null);
  for (const { date, future } of monthDays({}, today, month)) {
    const p = goal[date] || 0;
    cells.push({ date, state: future ? 'future' : isMet(p) ? 'met' : p > 0 ? 'some' : 'none', today: date === today });
  }
  while (cells.length % 7) cells.push(null);
  // met days next to met days of the same month, for the Goal view's streak band
  cells.forEach((c, i) => { if (c?.state === 'met') { c.runPrev = cells[i - 1]?.state === 'met'; c.runNext = cells[i + 1]?.state === 'met'; } });
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
};

// {date: [book]} for the days of 'YYYY-MM' that have an entry, books in data.books order
export const booksByDay = (data, month) => {
  const out = {};
  for (const book of data.books)
    for (const d of new Set(entriesOf(data, book.id).map((e) => e.date)))
      if (d.startsWith(month)) (out[d] ||= []).push(book);
  return out;
};

// one day's entries, oldest book first: [{book, read, minutes}] (read is pages, or minutes of audio)
export const dayEntries = (data, date) =>
  data.books.flatMap((book) => bookLog(data, book).filter((r) => r.date === date).map((r) => ({ book, read: r.read, minutes: r.minutes })));

// a book's first entry is skipped for minutes per page: it often holds a catch-up, not one day of reading
const laterLog = (data, book) => bookLog(data, book).slice(1);

// pages a day in this book over the days since its first entry, at most the last `window` days. Days without reading count;
// today counts once it has an entry. The first entry (often a catch-up) is used only until there are two later reading days.
export const pace = (data, book, today, window = 14) => {
  const log = bookLog(data, book).filter((r) => r.date <= today);
  if (!log.length) return 0;
  const later = log.slice(1), hasLater = later.filter((r) => r.read > 0).length >= 2;
  const start = hasLater ? addDays(log[0].date, 1) : log[0].date, windowStart = addDays(today, 1 - window);
  const from = start > windowStart ? start : windowStart, end = log.at(-1).date === today ? today : addDays(today, -1);
  const read = (hasLater ? later : log).filter((r) => r.date >= from).reduce((n, r) => n + r.read, 0);
  return read > 0 ? read / (diffDays(from, end) + 1) : 0;
};

export const ESTIMATE_MAX_DAYS = 60; // ponytail: beyond this an estimate says nothing useful

// {days, date} until the last page at the recent pace, or null when there is too little to go on
export const estimatedFinish = (data, book, today, window = 14) => {
  const left = book.totalPages - currentPage(data, book), p = pace(data, book, today, window);
  if (left <= 0 || p <= 0) return null;
  const days = Math.ceil(left / p);
  return days > ESTIMATE_MAX_DAYS ? null : { days, date: addDays(today, days) };
};

// minutes spent per page (per minute of position for audiobooks) over entries that have minutes, first entry skipped; null when unknown
export const minutesPerUnit = (data, book) => {
  const rows = laterLog(data, book).filter((r) => r.minutes != null && r.read > 0);
  const read = rows.reduce((n, r) => n + r.read, 0);
  return read ? rows.reduce((n, r) => n + r.minutes, 0) / read : null;
};

// Finishing logs the rest: data with an entry at the book's total on the finish date when the last position is
// below it (same day merges), else the same data. Audiobooks also get the missing minutes as time listened, unless
// that day's entry has no minutes, where the position change already counts as them.
export const finishRest = (data, book, on) => {
  const rest = book.totalPages - currentPage(data, book);
  if (rest <= 0) return data;
  const same = data.entries.find((e) => e.bookId === book.id && e.date === on);
  return logEntry(data, book.id, on, book.totalPages, book.format === 'audio' && same?.minutes != null ? rest : null);
};

// books finished in `year`: count and average rating to two decimals (null when none rated). Reading figures (pages, minutes)
// live in periodStats: they count what was logged in the year, not the full length of the books finished in it.
export const yearSummary = (data, year) => {
  const done = data.books.filter((b) => b.status === 'finished' && b.finishedOn?.startsWith(year));
  const rated = done.filter((b) => b.rating);
  return { count: done.length, rating: rated.length ? Math.round((100 * rated.reduce((n, b) => n + b.rating, 0)) / rated.length) / 100 : null };
};

// the earliest year with a finished book or an entry, as 'YYYY'; null with neither
export const firstYear = (data) => {
  const dates = [...data.entries.map((e) => e.date), ...data.books.filter((b) => b.status === 'finished' && b.finishedOn).map((b) => b.finishedOn)];
  return dates.length ? dates.reduce((a, b) => (b < a ? b : a)).slice(0, 4) : null;
};

// a share of the day's goal as a whole percent; under the goal it never reads 100 (99.6% is not met)
export const sharePct = (p) => (isMet(p) ? Math.round(p * 100) : Math.min(99, Math.round(p * 100)));

// --- book goals and finish-by targets (book-goals) ---

// the monthly and yearly book goals; missing means off
export const bookGoalsOf = (settings) => ({ month: settings.bookGoals?.month ?? null, year: settings.bookGoals?.year ?? null });

// books finished in a period: `prefix` is 'YYYY-MM' or 'YYYY'
export const booksFinishedIn = (data, prefix) => data.books.filter((b) => b.status === 'finished' && b.finishedOn?.startsWith(prefix)).length;

// progress of each goal that is on, null for one that is off: { month: {done, goal}|null, year: {done, goal}|null }
export const bookGoalProgress = (data, today) => {
  const g = bookGoalsOf(data.settings), month = monthGoalFor(data.settings, today.slice(0, 7), today);
  return {
    month: month ? { done: booksFinishedIn(data, today.slice(0, 7)), goal: month } : null,
    year: g.year ? { done: booksFinishedIn(data, today.slice(0, 4)), goal: g.year } : null,
  };
};

// --- per-month book goals (goals-tab) ---

const YM = /^\d{4}-(0[1-9]|1[0-2])$/;
// the goal of month `ym` ('YYYY-MM'): its own entry, else the former single goal for the current month only, else null
export const monthGoalFor = (settings, ym, today) => settings.bookGoals?.months?.[ym] ?? (ym === today.slice(0, 7) ? settings.bookGoals?.month ?? null : null);

// the most recent goal set before `ym` (the former single goal counts as the oldest), to prefill a month that has none; null when there is none
export const lastMonthGoal = (settings, ym) => {
  const months = settings.bookGoals?.months ?? {}, k = Object.keys(months).filter((m) => m < ym).sort().at(-1);
  return k ? months[k] : settings.bookGoals?.month ?? null;
};

// null when fine (an empty value clears), otherwise a message for the reader: a count is a whole number of at least 1
export const validateGoalCount = (raw) => (String(raw).trim() === '' || /^[0-9]+$/.test(String(raw).trim()) && Number(raw) >= 1 ? null : 'Use a whole number of at least 1, or leave it empty.');
export const validateMonthGoal = (raw, ym, today) => (ym < today.slice(0, 7) ? 'That month is over, so its goal cannot change.' : validateGoalCount(raw));

// new settings with the goal of `ym` set (n null clears it). Never mutates. With `today`, setting or clearing the current month
// also retires the former single goal, which would otherwise come back after a clear.
export const setMonthGoal = (settings, ym, n, today = '') => {
  const months = { ...settings.bookGoals?.months };
  if (n === null) delete months[ym]; else months[ym] = n;
  const retire = today && ym === today.slice(0, 7);
  return { ...settings, bookGoals: { ...bookGoalsOf(settings), ...(retire && { month: null }), months } };
};
export const setYearGoal = (settings, n) => ({ ...settings, bookGoals: { ...settings.bookGoals, ...bookGoalsOf(settings), year: n } });

// books finished in a period ('YYYY-MM' or 'YYYY'), in finish order (then title)
export const finishedIn = (data, prefix) =>
  data.books.filter((b) => b.status === 'finished' && b.finishedOn?.startsWith(prefix)).sort((a, b) => a.finishedOn.localeCompare(b.finishedOn) || a.title.localeCompare(b.title));

// the month page: { goal, books, slots, bonus, left, daysLeft }. slots has one entry per goal book (a book or null), bonus the books past the goal;
// without a goal there are no slots. daysLeft counts today: 0 for a month that is over.
export const monthSlots = (data, ym, today) => {
  const goal = monthGoalFor(data.settings, ym, today), books = finishedIn(data, ym), cur = today.slice(0, 7);
  const dim = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5)), 0).getDate();
  return {
    goal, books,
    slots: goal ? Array.from({ length: goal }, (_, i) => books[i] ?? null) : [],
    bonus: goal ? books.slice(goal) : [],
    left: goal ? Math.max(0, goal - books.length) : 0,
    daysLeft: ym > cur ? dim : ym === cur ? dim - Number(today.slice(8)) + 1 : 0,
  };
};

// months before the current one, newest first, from the earliest with a stored goal or a finished book: { ym, goal, done, bonus }.
// A month with neither a goal nor a finished book is left out.
export const pastMonths = (data, today) => {
  const cur = today.slice(0, 7), goals = data.settings.bookGoals?.months ?? {};
  const seen = new Set(Object.keys(goals));
  for (const b of data.books) if (b.status === 'finished' && b.finishedOn) seen.add(b.finishedOn.slice(0, 7));
  return [...seen].filter((m) => m < cur).sort().reverse().map((ym) => {
    const goal = goals[ym] ?? null, done = booksFinishedIn(data, ym);
    return { ym, goal, done, bonus: goal ? Math.max(0, done - goal) : 0 };
  });
};

// {from, to} of the calendar month or year containing `date` (ponytail: the old Stats screen's day and week kinds stay gone)
export const periodRange = (kind, date) => {
  if (kind === 'month') { const m = date.slice(0, 7); return { from: m + '-01', to: addDays(addMonths(m, 1) + '-01', -1) }; }
  return { from: date.slice(0, 4) + '-01-01', to: date.slice(0, 4) + '-12-31' };
};

// {date: {pages, mins, audio}}: pages and entry minutes of paper and e-books, audiobook minutes (entry minutes, else the position change)
export const dayTotals = (data) => {
  const days = {};
  for (const book of data.books)
    for (const r of bookLog(data, book)) {
      const t = (days[r.date] ||= { pages: 0, mins: 0, audio: 0 });
      if (book.format === 'audio') t.audio += r.minutes ?? r.read;
      else { t.pages += r.read; t.mins += r.minutes ?? 0; }
    }
  return days;
};

// figures of the month or year containing `date`: pages read, minutes read, minutes listened, and the days on which each happened
export const periodStats = (data, kind, date) => {
  const { from, to } = periodRange(kind, date), s = { pages: 0, mins: 0, audio: 0, pageDays: 0, audioDays: 0 };
  for (const [d, t] of Object.entries(dayTotals(data))) {
    if (d < from || d > to) continue;
    s.pages += t.pages; s.mins += t.mins; s.audio += t.audio;
    if (t.pages > 0) s.pageDays++;
    if (t.audio > 0) s.audioDays++;
  }
  return s;
};

// Past months list: the newest PAST_SHOWN earlier months stay visible, the rest fold away
export const PAST_SHOWN = 6;

// the year page's grid: [{ ym, books }] newest month first, finish order inside a month
export const yearGrid = (data, year) => {
  const months = [];
  for (const b of finishedIn(data, year)) {
    const ym = b.finishedOn.slice(0, 7);
    if (months.at(-1)?.ym !== ym) months.push({ ym, books: [] });
    months.at(-1).books.push(b);
  }
  return months.reverse();
};

// reading books with a Finish by date, soonest first: { book, pace } where pace is paceNeeded (null when nothing is needed). Passed targets stay.
export const deadlines = (data, today) =>
  data.books.filter((b) => b.status === 'reading' && b.target).sort((a, b) => a.target.localeCompare(b.target) || a.title.localeCompare(b.title))
    .map((book) => ({ book, pace: paceNeeded(data, book, today) }));

// what a reading book with a target needs per day (pages, or minutes for audio) counting today and the target day.
// Measured from the start of the day (the last position logged before today, else the start page), so the amount
// does not fall as the reader logs today. { need, read, done, days, left }: `read` is today's progress so far.
// null without a target, when not reading or with nothing left at the start of the day;
// { passed: true } once the target day is gone and the book is not at its end
export const paceNeeded = (data, book, today) => {
  if (book.status !== 'reading' || !book.target) return null;
  if (book.target < today) return currentPage(data, book) >= book.totalPages ? null : { passed: true };
  const from = pageBounds(data, book, today).min, left = book.totalPages - from;
  if (left <= 0) return null;
  const days = diffDays(today, book.target) + 1, need = Math.ceil(left / days);
  const read = Math.max(0, currentPage(data, book) - from);
  return { need, read, done: read >= need, days, left };
};

// null when fine (an empty value clears the target), otherwise a message for the reader
export const validateTarget = (on, today) => (on === '' || (isDate(on) && on >= today) ? null : 'Pick today or a later date.');

// pause until a chosen day: tomorrow or later (the other pauses run from today)
export const validatePauseDate = (on, today) => (isDate(on) && on > today ? null : 'Pick tomorrow or a later date.');

// ponytail: 8 fixed cover colours picked by a title hash; real covers come with link import
const COVERS = ['#2f4f6f', '#3d6b6b', '#6e4a87', '#1f6f8b', '#8c5a2b', '#a8433f', '#2d3a6b', '#4f6b3a'];
export const coverColor = (title) => {
  let h = 0;
  for (const ch of String(title)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return COVERS[h % COVERS.length];
};

// Cover photos live in IndexedDB (covers.js). The blob's book.cover is null, an inline data URL (older data, or a photo
// that could not be stored), or COVER_MARK. covers is a Map of book id to data URL.
export const COVER_MARK = 'idb';
export const isInlineCover = (c) => typeof c === 'string' && c.startsWith('data:');
// what an <img> should show for a book, or null for the generated cover
export const coverSrc = (b, covers) => (b.cover === COVER_MARK ? covers.get(b.id) ?? null : b.cover || null);
// a copy of the blob with every marker replaced by its data URL (null when the photo is missing), for export and sync
export const withInlineCovers = (blob, covers) => ({
  ...blob,
  books: blob.books.map((b) => (b.cover === COVER_MARK ? { ...b, cover: covers.get(b.id) ?? null } : b)),
});

export const lastDays = (days, today, n = 30) =>
  Array.from({ length: n }, (_, i) => addDays(today, i - n + 1)).map((date) => ({ date, pages: days[date] || 0 }));

// --- library ---

// null when fine, otherwise a message. minTotal: highest page already logged (when editing).
// strict: the add/edit form, where an author is required (books from older data may have none).
// For audio, totalPages and startPage are minutes.
export const validateBook = ({ title, author = '', format = 'paper', totalPages, startPage = 0 }, minTotal = 0, strict = false) => {
  const audio = format === 'audio';
  const hmText = (n) => `${Math.floor(n / 60)} h ${String(n % 60).padStart(2, '0')} min`;
  if (typeof title !== 'string' || !title.trim()) return 'Enter a title.';
  if (strict && (typeof author !== 'string' || !author.trim())) return 'Enter an author.';
  if (!isInt(totalPages) || totalPages <= 0) return audio ? 'Enter the total duration.' : 'Enter the total number of pages.';
  if (!isInt(startPage) || startPage < 0 || startPage > totalPages) return audio ? 'Current position must be between 0 and the total duration.' : 'Current page must be between 0 and total pages.';
  if (totalPages < minTotal) return audio ? `Total duration cannot be below ${hmText(minTotal)}, which is already logged.` : `Total pages cannot be below page ${minTotal}, which is already logged.`;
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

// --- book page: quarter-star rating and start/finish dates (book-page-v2) ---

// New rating after a tap: a whole star (n) sets it, tapping it again clears; +1/4, +2/4, +3/4 (q) refine the whole part
export const rateStep = (rating, n, q = 0) => {
  if (n) return rating === n ? null : n;
  const whole = Math.floor(rating || 0);
  if (whole >= 5) return rating; // 5 is the top
  const next = whole + q / 4;
  return next === rating ? (whole || null) : next;
};

// --- re-read: each read is its own book; rereadOf names the read it follows ---

// the first read that still exists (id) and how many links lead to it; seen stops a cycle from a hand-edited file
const firstRead = (data, book) => {
  const seen = new Set([book.id]);
  let b = book, depth = 0;
  for (let prev; b.rereadOf && !seen.has(b.rereadOf) && (prev = data.books.find((x) => x.id === b.rereadOf)); depth++) { seen.add(prev.id); b = prev; }
  return { id: b.id, depth };
};
// every read of this book, oldest first
export const readsOf = (data, book) => {
  const root = firstRead(data, book).id;
  return data.books.map((b) => ({ b, f: firstRead(data, b) })).filter((x) => x.f.id === root)
    .sort((x, y) => x.f.depth - y.f.depth || x.b.createdOn.localeCompare(y.b.createdOn)).map((x) => x.b);
};
// only the newest read offers Re-read, so the reads stay one line
export const canReread = (data, book) => (book.status === 'finished' || book.status === 'dnf') && readsOf(data, book).at(-1)?.id === book.id;
// a new read from the beginning, started today; the earlier read is left as it is
export const rereadBook = (data, book, id, today, cover) => ({
  ...data,
  books: [...data.books, newBook({
    id, title: book.title, author: book.author, format: book.format, totalPages: book.totalPages, genre: book.genre,
    series: book.series && { ...book.series }, source: book.source, cover, rereadOf: book.id, startedOn: today, createdOn: today,
  })],
});

// Started: the reader's override, else the first logged day
export const startedOf = (data, book) => book.startedOn ?? entriesOf(data, book.id)[0]?.date ?? null;
// finish card figures for a finished book: amount read (pages, or minutes for audiobooks), days from start to finish
// (both counted), and how many books were finished in the year of its finish date
export const finishSummary = (data, book) => {
  const start = startedOf(data, book), end = book.finishedOn, year = end.slice(0, 4);
  return { amount: book.totalPages - (book.startPage || 0), days: start && start <= end ? diffDays(start, end) + 1 : 1, year, count: booksFinishedIn(data, year) };
};

// error text, or null; an empty value clears the override
export const validateStarted = (data, book, on, today) => {
  if (!on) return null;
  if (!isDate(on) || on > today) return 'Pick today or an earlier date.';
  const first = entriesOf(data, book.id)[0]?.date;
  if (first && on > first) return 'Started cannot be after the first logged day.';
  if (book.finishedOn && on > book.finishedOn) return 'Started cannot be after Finished.';
  return null;
};

export const validateFinished = (data, book, on, today) => {
  if (!isDate(on) || on > today) return 'Pick today or an earlier date.';
  const start = startedOf(data, book);
  if (start && on < start) return 'Finished cannot be before Started.';
  const last = entriesOf(data, book.id).at(-1)?.date;
  if (last && on < last) return 'Finished cannot be before the last logged day.';
  return null;
};

// --- backup reminder ---

export const BACKUP_MAX_DAYS = 7; // ponytail: tunable; remind once the last export is older than this
export const BACKUP_MIN_READING_DAYS = 7; // never exported: stay quiet during the first week of use

// {due, days}: days since the last export (null when never exported)
export const backupDue = (lastExport, days, today) => {
  if (lastExport) {
    const n = diffDays(lastExport, today);
    return { due: n > BACKUP_MAX_DAYS, days: n };
  }
  return { due: countingDays(days).length >= BACKUP_MIN_READING_DAYS, days: null };
};

// --- milestones: derived, never stored ---

const STREAK_STEPS = [7, 30, 100, 365], BOOK_STEPS = [10, 25, 50], PAGE_STEP = 1000;
const RANK = { books: 4, day: 3, streak: 2, pages: 1 };
export const STREAK_LINES = { 7: 'A whole week of reading.', 30: 'A month without missing a day.', 100: 'A hundred days. Remarkable.', 365: 'A full year, every single day.' };

// keys of every milestone reached now: 'streak:30', 'pages:2000', 'books:2026:10', 'day:2026-12-04' (today's goal is met)
export const milestones = (data, today) => {
  const out = new Set(), year = today.slice(0, 4);
  if (isMet(dayProgress(data)[today] || 0)) out.add('day:' + today);
  const streak = currentStreak(dayProgress(data), today).count;
  for (const n of STREAK_STEPS) if (streak >= n) out.add('streak:' + n);
  // page milestones stay page-based: audiobook minutes are not pages
  const total = data.books.filter((b) => b.format !== 'audio').reduce((n, b) => n + bookLog(data, b).reduce((m, r) => m + r.read, 0), 0);
  for (let p = PAGE_STEP; p <= total; p += PAGE_STEP) out.add('pages:' + p);
  const books = data.books.filter((b) => b.status === 'finished' && b.finishedOn?.startsWith(year)).length;
  for (const n of BOOK_STEPS) if (books >= n) out.add(`books:${year}:${n}`);
  return out;
};

// the biggest milestone in `after` that was not in `before`, or null
export const crossed = (before, after) => {
  const key = (k) => [RANK[k.split(':')[0]], Number(k.split(':').at(-1)) || 0];
  return [...after].filter((k) => !before.has(k)).sort((a, b) => key(b)[0] - key(a)[0] || key(b)[1] - key(a)[1])[0] ?? null;
};

// --- backup ---

const isStr = (s) => typeof s === 'string';
const posInt = (n) => isInt(n) && n > 0;
const dateOrNull = (d) => d === null || isDate(d);

// optional map of 'YYYY-MM' to a whole number of at least 1
const validMonths = (m) => m === undefined || (!!m && typeof m === 'object' && !Array.isArray(m) && Object.entries(m).every(([k, v]) => YM.test(k) && posInt(v)));

const validSettings = (s) =>
  !!s && Array.isArray(s.goals) && s.goals.length > 0 &&
  s.goals.every((g, i) => !!g && (i === 0 ? g.from === null : isDate(g.from) && (i < 2 || g.from > s.goals[i - 1].from)) && posInt(g.pages) && posInt(g.minutes)) &&
  !!s.shortcuts && ['book', 'audio'].every((k) => Array.isArray(s.shortcuts[k]) && s.shortcuts[k].every(posInt)) &&
  (s.theme === undefined || THEMES.includes(s.theme)) &&
  (s.badge === undefined || typeof s.badge === 'boolean') &&
  (s.bookGoals === undefined || (!!s.bookGoals && ['month', 'year'].every((k) => s.bookGoals[k] === null || posInt(s.bookGoals[k])) && validMonths(s.bookGoals.months)));

const validBook = (b) =>
  !!b && isStr(b.id) && !!b.id && !validateBook(b) &&
  isStr(b.author) && FORMATS.includes(b.format) && STATUSES.includes(b.status) && isDate(b.createdOn) &&
  dateOrNull(b.pausedUntil) && dateOrNull(b.startedOn) && (b.target === undefined || dateOrNull(b.target)) &&
  (b.status === 'finished' ? isDate(b.finishedOn) : dateOrNull(b.finishedOn)) &&
  (b.rating === null || (typeof b.rating === 'number' && b.rating >= 0.25 && b.rating <= 5 && (b.rating * 4) % 1 === 0)) &&
  isStr(b.note) && isStr(b.genre) && isStr(b.source) && (b.cover === null || isStr(b.cover)) &&
  (b.series === null || (!!b.series && isStr(b.series.name) && !!b.series.name && (typeof b.series.no === 'number' || isStr(b.series.no)))) &&
  Array.isArray(b.statusLog) && b.statusLog.every((l) => !!l && STATUSES.includes(l.status) && isDate(l.on) && (l.until === undefined || isDate(l.until))) &&
  (b.rereadOf === undefined || (isStr(b.rereadOf) && !!b.rereadOf)); // re-read: may name a deleted read

// null when the blob is a valid version 2 export, otherwise why not. Older versions are not converted.
export const validateBlob = (x) => {
  if (!x || typeof x !== 'object' || x.version !== 2) return 'Not a Reading Tracker export (wrong version).';
  if (!Array.isArray(x.books) || !Array.isArray(x.entries)) return 'Export is missing books or entries.';
  if (!validSettings(x.settings)) return 'Export has invalid settings.';
  const books = new Map();
  for (const b of x.books) {
    if (!validBook(b) || books.has(b.id)) return 'Export contains an invalid book.';
    books.set(b.id, b);
  }
  const seen = new Set();
  for (const e of x.entries) {
    const b = e && books.get(e.bookId);
    if (!b || !isDate(e.date) || !isInt(e.page) || e.page < b.startPage || e.page > b.totalPages || seen.has(e.bookId + e.date) ||
      !(e.minutes === null || (isInt(e.minutes) && e.minutes >= 0)))
      return 'Export contains an invalid entry.';
    seen.add(e.bookId + e.date);
  }
  for (const b of books.values()) if (bookLog(x, b).some((r) => r.read < 0)) return 'Export contains entries that go backwards.';
  return null;
};

// --- sync merge: three-way, record by record (books by id, entries by book and date, settings by key) ---
// A device keeps the copy it last synced (its base). What only one side changed since the base is kept; what both
// changed differently is a tie: an entry keeps the higher page, a book or a setting keeps this device's version, or the server's
// when there is no base (this device has not synced since before merges existed, so its copy is the old one).
const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
const coverMark = (c) => (typeof c === 'string' && !c.startsWith('#') ? '#' + fnv(c) + ':' + c.length : c); // a photo as a short fingerprint
const markCover = (b) => (b && b.cover ? { ...b, cover: coverMark(b.cover) } : b);
// the base a device stores: photos only as fingerprints, so it stays small
export const syncBase = (blob) => ({ ...blob, books: blob.books.map(markCover) });
// key order does not matter when comparing records
const canon = (v) => (v === undefined ? undefined : JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x)));
const pickOne = (norm, tie, b, l, r) => {
  const cb = canon(norm(b)), cl = canon(norm(l)), cr = canon(norm(r));
  if (cl === cr) return l;
  if (cl === cb) return r; // only the other device changed it (r undefined: deleted there)
  if (cr === cb) return l;
  return tie(l, r);
};
const mergeList = (keyOf, norm, tie, b, l, r) => {
  const [B, Lm, Rm] = [b, l, r].map((xs) => new Map(xs.map((x) => [keyOf(x), x])));
  return [...new Set([...Lm.keys(), ...Rm.keys(), ...B.keys()])].map((k) => pickOne(norm, tie, B.get(k), Lm.get(k), Rm.get(k))).filter((x) => x !== undefined);
};
const entryKey = (e) => e.bookId + '|' + e.date;
const badBook = (blob, b) => entriesOf(blob, b.id).some((e) => e.page < b.startPage || e.page > b.totalPages) || bookLog(blob, b).some((r) => r.read < 0);
// base: the last synced copy (null: unknown, then every difference is a tie); local and remote with photos inline.
// Returns { blob, ok }: ok false when even the repaired result fails validateBlob (then nothing should be replaced).
export const mergeBlobs = (base, local, remote) => {
  const known = !!base;
  base ||= { settings: {}, books: [], entries: [] };
  const id = (x) => x, mine = (l, r) => (l === undefined || (!known && r !== undefined) ? r : l);
  const books = mergeList((b) => b.id, markCover, mine, base.books, local.books, remote.books);
  const has = new Set(books.map((b) => b.id));
  let entries = mergeList(entryKey, id, (l, r) => (!l ? r : !r ? l : r.page > l.page ? r : l), base.entries, local.entries, remote.entries)
    .filter((e) => has.has(e.bookId)); // a deleted book takes its entries with it
  const settings = {};
  for (const k of new Set([...Object.keys(local.settings), ...Object.keys(remote.settings), ...Object.keys(base.settings || {})])) {
    const v = pickOne(id, mine, base.settings?.[k], local.settings[k], remote.settings[k]);
    if (v !== undefined) settings[k] = v;
  }
  let blob = { version: 2, settings, books, entries };
  // a book whose merged pages do not add up (both devices logged it differently): take one device's book and entries whole,
  // this device's, or the server's when there is no base (as for a tie)
  const [first, second] = known ? [local, remote] : [remote, local];
  for (const b of books.filter((x) => badBook(blob, x))) {
    const from = first.books.some((x) => x.id === b.id) ? first : second;
    blob = { ...blob, books: blob.books.map((x) => (x.id === b.id ? from.books.find((y) => y.id === b.id) : x)), entries: [...blob.entries.filter((e) => e.bookId !== b.id), ...from.entries.filter((e) => e.bookId === b.id)] };
  }
  return { blob, ok: !validateBlob(blob) };
};

// --- encrypted sync: code, sync key, key derivation, encryption (Web Crypto only; no clock, no DOM, no network) ---
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

// 16 random bytes as 26 base32 characters in groups of four: ABCD-EFGH-IJKL-MNOP-QRST-UV
export const makeCode = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let bits = '';
  for (const b of bytes) bits += b.toString(2).padStart(8, '0');
  bits = bits.padEnd(130, '0');
  let s = '';
  for (let i = 0; i < 130; i += 5) s += B32[parseInt(bits.slice(i, i + 5), 2)];
  return s.replace(/(.{4})(?=.)/g, '$1-');
};

// the code's 16 bytes, or null when the text is not a code (dashes, spaces and case are ignored)
export const codeBytes = (text) => {
  const s = String(text).replace(/[\s-]/g, '').toUpperCase();
  if (!/^[A-Z2-7]{26}$/.test(s)) return null;
  let bits = '';
  for (const c of s) bits += B32.indexOf(c).toString(2).padStart(5, '0');
  return Uint8Array.from({ length: 16 }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8), 2));
};
export const cleanCode = (text) => {
  const s = String(text).replace(/[\s-]/g, '').toUpperCase();
  return codeBytes(s) ? s.replace(/(.{4})(?=.)/g, '$1-') : null;
};

// the server address as typed: an https address, reduced to its origin; null otherwise
export const parseServer = (text) => {
  try {
    const u = new URL(String(text).trim());
    return u.protocol === 'https:' && u.hostname.includes('.') && !u.username && !u.password ? u.origin : null;
  } catch { return null; }
};

// the sync key is "<https address>/#<code>"; parse gives {server, code} or null
export const syncKey = (server, code) => server + '/#' + code;
export const parseSyncKey = (text) => {
  const s = String(text).trim(), at = s.indexOf('#');
  if (at < 0) return null;
  const server = parseServer(s.slice(0, at)), code = cleanCode(s.slice(at + 1));
  return server && code ? { server, code } : null;
};

const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

// id and write token (hex) and the AES-GCM key, each from its own HKDF-SHA256 derivation of the code
export const deriveSync = async (code) => {
  const raw = codeBytes(code);
  if (!raw) throw new Error('Not a sync code');
  const base = await crypto.subtle.importKey('raw', raw, 'HKDF', false, ['deriveBits']);
  const bits = (info, n = 256) => crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: new TextEncoder().encode(info) }, base, n);
  const [id, token, key] = await Promise.all([bits('id'), bits('write'), bits('key')]);
  return { id: toHex(id), token: toHex(token), key: await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt', 'decrypt']) };
};

// body = 12-byte IV, then the ciphertext
export const encryptText = async (key, text) => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text)));
  const out = new Uint8Array(12 + ct.length);
  out.set(iv); out.set(ct, 12);
  return out;
};
export const decryptText = async (key, bytes) => {
  const b = new Uint8Array(bytes);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)));
};

// "Last synced ..." from an ISO time and now (ms)
export const syncAgo = (iso, now) => {
  const s = Math.max(0, Math.floor((now - Date.parse(iso)) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return m + (m === 1 ? ' minute' : ' minutes') + ' ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + (h === 1 ? ' hour' : ' hours') + ' ago';
  const d = Math.floor(h / 24);
  return d + (d === 1 ? ' day' : ' days') + ' ago';
};

// book-lookup: an Open Library search.json answer as result rows. The answer is outside data: anything malformed is skipped, never thrown.
const wholePos = (n) => (Number.isInteger(n) && n > 0 ? n : null);
export const lookupHits = (json) => (Array.isArray(json?.docs) ? json.docs : [])
  .filter((d) => typeof d?.title === 'string' && d.title.trim())
  .slice(0, 8)
  .map((d) => {
    const e = d.editions?.docs?.[0]; // the edition that best matches the query (a translation found by its ISBN, say); the work's details otherwise
    return {
      title: typeof e?.title === 'string' && e.title.trim() ? e.title.trim() : d.title.trim(),
      author: Array.isArray(d.author_name) ? d.author_name.filter((a) => typeof a === 'string' && a.trim()).join(', ') : '',
      year: wholePos(d.first_publish_year), pages: wholePos(d.number_of_pages_median), coverId: wholePos(e?.cover_i) ?? wholePos(d.cover_i),
      edition: typeof e?.key === 'string' && /^\/books\/OL\d+M$/.test(e.key) ? e.key : null, // only ever an Open Library edition path
    };
  });
// an Open Library edition record's own page count, or null
export const editionPages = (json) => wholePos(json?.number_of_pages);

// whats-new: the changelog entries this device has not shown yet, newest first, at most 5. seen is the version shown last
// (null when none); a device with no books and no seen version is a fresh install and gets none.
// ponytail: a seen version not in the list (dropped, or newer after a rollback) shows the newest once; harmless, so not ordered.
export function unseenChanges(changes, seen, hasData) {
  if (!changes.length || seen === changes[0].version) return [];
  if (seen == null) return hasData ? changes.slice(0, 1) : [];
  const i = changes.findIndex((c) => c.version === seen);
  return i < 0 ? changes.slice(0, 1) : changes.slice(0, Math.min(i, 5));
}
