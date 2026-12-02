import { L, ok, tick, W, open, txt, go, store, $, $$, sh, click, fill, today, yest, v2, type, imp } from './helpers.js';

export default async function () {
  let form;
  // --- add book v2: the form, More options, edit, cover photo ---
  localStorage.clear(); await open('#/add');
  form = $('form[data-act=add]');
  ok('add form: fields in the brief order', ['title', 'author', 'photo', 'format', 'totalPages'].every((n, i, a) => !i || form.querySelector('[name=' + a[i - 1] + ']').compareDocumentPosition(form.querySelector('[name=' + n + ']')) & 4), 'order');
  ok('add form: More options folded and names its fields', $('details.more') && !$('details.more').open && $('details.more summary').textContent.includes('Genre') && $('details.more summary').textContent.includes('Series') && $('details.more summary').textContent.includes('Source'));
  ok('add form: inputs are 16px or larger', [...form.querySelectorAll('input:not([type=radio]):not([type=file]), select')].every((i) => parseFloat(W().getComputedStyle(i).fontSize) >= 16), [...form.querySelectorAll('input, select')].map((i) => i.name + ':' + W().getComputedStyle(i).fontSize));
  ok('add form: format default paperback, pages shown, duration hidden', form.querySelector('[name=format]:checked').value === 'paper' && !form.elements.totalPages.closest('.pg').hidden && form.querySelector('.tm').hidden && W().getComputedStyle(form.querySelector('.tm')).display === 'none');
  fill(form, { title: 'Dune', author: 'Frank Herbert' }); form.requestSubmit(); await tick();
  ok('add: missing total pages flagged, nothing added', $('.msg').textContent.includes('total') && !store());
  fill(form, { totalPages: '612' }); form.requestSubmit(); await tick();
  let dune = store().books[0];
  ok('add: new unread book', dune.title === 'Dune' && dune.author === 'Frank Herbert' && dune.format === 'paper' && dune.totalPages === 612 && dune.startPage === 0 && dune.status === 'reading' && dune.cover === null && L.currentPage(store(), dune) === 0 && txt().includes('Dune'));
  await go('#/add'); form = $('form[data-act=add]');
  fill(form, { title: 'Hobbit', author: 'Tolkien', totalPages: '300', startPage: '120' }); form.requestSubmit(); await tick();
  ok('add: already in progress, no pages recorded', store().books[1].startPage === 120 && L.currentPage(store(), store().books[1]) === 120 && store().entries.length === 0);
  await go('#/add'); form = $('form[data-act=add]');
  fill(form, { totalPages: '300' }); await click('[name=format][value=audio]');
  ok('add: switching to audiobook clears the total and swaps the fields', form.elements.totalPages.value === '' && !form.querySelector('.tm').hidden && form.elements.totalPages.closest('.pg').hidden);
  fill(form, { title: 'Project', author: 'Andy Weir', totalh: '16', totalm: '10' }); await click('details.more summary');
  fill(form, { genre: 'Science Fiction', seriesName: 'Hail', seriesNo: '2', source: 'Library' }); form.requestSubmit(); await tick();
  const audio = store().books[2];
  ok('add: audiobook 16 h 10 min stored as minutes, position 0', audio.format === 'audio' && audio.totalPages === 970 && audio.startPage === 0, JSON.stringify(audio));
  ok('add: More options saved', audio.genre === 'Science Fiction' && audio.series.name === 'Hail' && audio.series.no === 2 && audio.source === 'Library');
  ok('add: the blob stays valid', !L.validateBlob(store()));
  await go('#/add'); form = $('form[data-act=add]'); fill(form, { title: 'Bad', author: 'X', totalPages: '100' }); await click('[name=format][value=audio]');
  fill(form, { totalh: '1', totalm: '75' }); form.requestSubmit(); await tick();
  ok('add: minutes above 59 refused', $('.msg').textContent.includes('duration') && store().books.length === 3);

  // edit
  localStorage.setItem('reading-tracker', JSON.stringify(v2([{ id: 'x', title: 'Edit me', author: 'Typo', totalPages: 500, createdOn: L.addDays(today, -9) }, { id: 'y', title: 'Hear', format: 'audio', author: 'A', totalPages: 600, createdOn: L.addDays(today, -8) }], [{ bookId: 'x', date: yest, page: 340 }, { bookId: 'y', date: yest, page: 200 }])));
  await open('#/book/x');
  ok('edit: book page links to the form, inline edit gone', $('a[href="#/edit/x"]')?.textContent === 'Edit book' && !$('details.edit') && !$('form[data-act=edit]') && txt().includes('Typo'));
  await click('a[href="#/edit/x"]');
  form = $('form[data-act=edit]');
  ok('edit: same form, filled in, More options folded', W().location.hash === '#/edit/x' && form.title.value === 'Edit me' && form.author.value === 'Typo' && form.elements.totalPages.value === '500' && !$('details.more').open && !form.elements.startPage);
  fill(form, { totalPages: '300' }); form.requestSubmit(); await tick();
  ok('edit: too few pages refused with the minimum', $('.msg').textContent.includes('below page 340') && store().books[0].totalPages === 500 && W().location.hash === '#/edit/x');
  fill(form, { author: 'Right Name', totalPages: '340' }); form.requestSubmit(); await tick();
  ok('edit: author corrected, back on the book page', store().books[0].author === 'Right Name' && store().books[0].totalPages === 340 && W().location.hash === '#/book/x' && txt().includes('Right Name'));
  await go('#/edit/y'); form = $('form[data-act=edit]');
  ok('edit: audiobook shows h and min, format locked once logged', form.elements.totalh.value === '10' && form.elements.totalm.value === '0' && form.querySelector('[name=format]').disabled);
  fill(form, { totalh: '3', totalm: '10' }); form.requestSubmit(); await tick();
  ok('edit: duration cannot go below the logged position', $('.msg').textContent.includes('below 3 h 20 min') && store().books[1].totalPages === 600);
  await go('#/edit/nope'); ok('edit: unknown book', txt().includes('Book not found'));

  // cover photo
  const photo = async (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#c33'; g.fillRect(0, 0, w, h); g.fillStyle = '#39c'; g.fillRect(w / 4, h / 4, w / 2, h / 2); return new File([await new Promise((r) => c.toBlob(r, 'image/png'))], 'cover.png', { type: 'image/png' }); };
  const choose = async (file) => { const dt = new DataTransfer(); dt.items.add(file); const i = $('[name=photo]'); i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); for (let n = 0; n < 50 && !$('#cover-prev img'); n++) await tick(20); };
  await go('#/edit/x'); form = $('form[data-act=edit]');
  ok('cover: none yet, remove hidden', !$('#cover-prev img') && $('[data-act=cover-remove]').hidden && $('input[type=file]').accept === 'image/*');
  await choose(await photo(900, 1350));
  ok('cover: preview shows the photo, remove offered', !!$('#cover-prev img') && !$('[data-act=cover-remove]').hidden);
  form.requestSubmit(); await tick();
  const cv = store().books[0].cover;
  const dim = await new Promise((r) => { const i = new Image(); i.onload = () => r([i.naturalWidth, i.naturalHeight]); i.src = cv; });
  ok('cover: stored as a 240px wide JPEG data URL', cv.startsWith('data:image/jpeg') && dim[0] === 240 && dim[1] === 360 && cv.length < 40000, dim + ' ' + cv.length);
  ok('cover: shown on its page', !!$('.dhead .cover img'));
  await go('#/'); ok('cover: shown on home', !!$$('button.book').find((b) => b.textContent.includes('Edit me'))?.querySelector('.cover img') && !$$('button.book').find((b) => b.textContent.includes('Hear')).querySelector('.cover img'));
  await go('#/shelf'); ok('cover: shown on the shelf', !!$('.grid a[href="#/book/x"] .cover img'));
  await click('nav .fab'); await click($$('.pick').find((p) => p.textContent.includes('Edit me')));
  ok('cover: shown in the log window', !!sh().querySelector('header .cover img') || !!sh().querySelector('.cover img'));
  sh().close();
  ok('cover: the export still imports', !L.validateBlob(store()));
  await go('#/settings'); await imp(JSON.stringify(store()));
  ok('cover: import keeps the photo', $('#backup-msg').textContent === 'Imported.' && store().books[0].cover === cv, $('#backup-msg').textContent);
  await go('#/edit/x'); await click('[data-act=cover-remove]');
  ok('cover: remove brings the generated cover back in the form', !$('#cover-prev img') && $('[data-act=cover-remove]').hidden);
  $('form[data-act=edit]').requestSubmit(); await tick();
  ok('cover: removed, generated cover is back', store().books[0].cover === null && !$('.dhead .cover img') && $('.dhead .cover').getAttribute('style').includes(L.coverColor('Edit me')));
  await go('#/edit/x'); await choose(new File(['not an image'], 'a.png', { type: 'image/png' }));
  for (let n = 0; n < 50 && !$('.msg').textContent; n++) await tick(20);
  ok('cover: an unreadable photo keeps the generated cover', $('.msg').textContent.includes('could not be read') && !$('#cover-prev img'));

}
