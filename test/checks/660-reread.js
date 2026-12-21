import { ok, tick, D, open, store, $, $$, click, today, yest, d2, d3, v2, go, until, toast, idbAll, jpeg, txt } from './helpers.js';

// --- re-read: a Read or DNF book starts a new read; the earlier read keeps its logs; the book page counts the reads ---
export default async function () {
  const start = d3;
  const seed = v2([
    { id: 'f', title: 'Twice Told', author: 'Au', totalPages: 200, status: 'finished', finishedOn: d2, startedOn: start, rating: 4, note: 'loved it', genre: 'Fantasy', cover: jpeg('#c33'), createdOn: start },
    { id: 'n', title: 'Gave Up', author: 'Au', totalPages: 300, status: 'dnf', createdOn: start },
  ], [{ bookId: 'f', date: start, page: 120 }, { bookId: 'f', date: d2, page: 200 }, { bookId: 'n', date: start, page: 120 }]);
  localStorage.setItem('reading-tracker', JSON.stringify(seed));
  await open('#/book/f');
  ok('re-read: a Read book offers a quiet Re-read beside Edit book, and has no Reads panel yet', $('.bookbtns [data-act=reread]')?.classList.contains('quiet') && !$('.actions2 [data-act=reread]') && !$('.reads'));

  const reread = async () => { const n = store().books.length; await click('[data-act=reread]'); return until(() => store().books.length === n + 1 && W().location.hash === '#/'); };
  const W = () => D().defaultView;
  { const b = $('[data-act=reread]'); b.click(); b.click(); await until(() => W().location.hash === '#/'); await tick(120); }
  ok('re-read: a double tap starts one read, not two', store().books.length === 3, store().books.length);
  await click(toast().querySelector('button')); await tick(80);
  await go('#/book/f');
  ok('re-read: tapping it starts a new read and goes Home', await reread());
  ok('re-read: the toast says so and offers Undo', !toast().hidden && toast().textContent.includes('Reading again · Twice Told') && !toast().querySelector('button').hidden);
  await click(toast().querySelector('button')); await tick(80);
  ok('re-read: Undo removes the new read', store().books.length === 2 && store().books.every((b) => !b.rereadOf));

  await go('#/book/f');
  await reread(); await tick(80);
  const s = store(), f = s.books.find((b) => b.id === 'f'), r = s.books.find((b) => b.rereadOf === 'f');
  ok('re-read: the new read is reading from the beginning, started today, same details',
    r && r.status === 'reading' && r.startPage === 0 && r.startedOn === today && r.genre === 'Fantasy' && r.rating === null && r.note === '' && r.cover === 'idb', JSON.stringify(r));
  ok('re-read: the earlier read keeps its logs, rating, note and finish date',
    f.status === 'finished' && f.finishedOn === d2 && f.rating === 4 && f.note === 'loved it' && s.entries.filter((e) => e.bookId === 'f').length === 2, JSON.stringify(f));
  ok('re-read: the new read is on Today', $$('button.book').some((b) => b.textContent.includes('Twice Told')));
  const photos = await idbAll();
  ok('re-read: the cover photo is copied for the new read', !!photos[r.id] && photos[r.id] === photos.f);

  await go('#/book/f'); await tick(80);
  ok('re-read: the earlier read no longer offers Re-read', !$('[data-act=reread]'));
  ok('re-read: the earlier read shows the Reads panel', !!$('.reads') && $('.reads').textContent.includes('Read 1 time') && $('.reads').textContent.includes('1st read') && $('.reads').textContent.includes('2nd read'), $('.reads')?.textContent);
  ok('re-read: it links to the new read', !!$('.reads a[href="#/book/' + r.id + '"]'));
  await go('#/book/' + r.id); await tick(80);
  ok('re-read: the new read shows the panel, marks itself and links back', !!$('.reads a[href="#/book/f"]') && $('.reads').textContent.includes('This read') && $('.reads').textContent.includes('Reading'), $('.reads')?.textContent);

  // DNF: Resume stays, Re-read starts over and the DNF read stays DNF
  await go('#/book/n'); await tick(80);
  ok('re-read: a DNF book offers Resume and Re-read', !!$('[data-act=resume]') && !!$('[data-act=reread]'));
  await reread(); await tick(80);
  const n2 = store().books.find((b) => b.rereadOf === 'n'), n = store().books.find((b) => b.id === 'n');
  ok('re-read: from DNF the new read starts at the beginning, the DNF read keeps its entry', n2 && n2.startPage === 0 && n.status === 'dnf' && store().entries.some((e) => e.bookId === 'n' && e.page === 120));

  // deleting the middle read keeps the others together
  localStorage.setItem('reading-tracker', JSON.stringify(v2([
    { id: 'a', title: 'Thrice', totalPages: 100, status: 'finished', finishedOn: d3, createdOn: d3 },
    { id: 'b', title: 'Thrice', totalPages: 100, status: 'finished', finishedOn: d2, rereadOf: 'a', createdOn: d2 },
    { id: 'c', title: 'Thrice', totalPages: 100, rereadOf: 'b', createdOn: yest },
  ], [])));
  await open('#/book/a');
  ok('re-read: three reads, two finished', $('.reads')?.textContent.includes('Read 2 times') && $$('.reads .drow').length === 3, $('.reads')?.textContent);
  await go('#/book/b'); await tick(80);
  await click('[data-act=del-book]'); await tick(80);
  ok('re-read: deleting the middle read links the next to the first', store().books.find((x) => x.id === 'c')?.rereadOf === 'a');
  await go('#/book/a'); await tick(80);
  ok('re-read: the first read now lists two reads', $$('.reads .drow').length === 2 && $('.reads').textContent.includes('Read 1 time'), txt());
}
