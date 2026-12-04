import { L, ok, tick, $, open, go, store, today, yest, v2 } from './helpers.js';

// --- genre-format: Dystopia in the genre list; paper and e-book can swap after logging, audiobooks cannot ---
export default async function () {
  const books = [
    { id: 'pp', title: 'Paper one', author: 'A. Writer', totalPages: 300, startPage: 40, createdOn: L.addDays(today, -20) },
    { id: 'au', title: 'Audio one', author: 'A. Writer', format: 'audio', totalPages: 600, createdOn: L.addDays(today, -20) },
  ];
  localStorage.setItem('reading-tracker', JSON.stringify(v2(books, [{ bookId: 'pp', date: yest, page: 90 }, { bookId: 'au', date: yest, page: 120 }])));
  await open('#/edit/pp'); await tick(100);
  const f = () => $('form[data-act=edit]');
  ok('genres: Dystopia is in the pick list', [...f().elements.genre.options].some((o) => o.value === 'Dystopia'));
  const r = (v) => f().querySelector('[name=format][value=' + v + ']');
  ok('format: a logged paper book can switch to e-book, not to audiobook', !r('ebook').disabled && r('audio').disabled && !r('paper').disabled);
  r('ebook').click(); await tick();
  f().requestSubmit(); await tick(200);
  const b = store().books.find((x) => x.id === 'pp');
  ok('format: paper to e-book keeps the start page and the logged position', b.format === 'ebook' && b.startPage === 40 && b.totalPages === 300 && store().entries.some((e) => e.bookId === 'pp' && e.page === 90), JSON.stringify(b));
  await go('#/edit/au'); await tick(100);
  ok('format: a logged audiobook stays an audiobook', r('paper').disabled && r('ebook').disabled && !r('audio').disabled);
}
