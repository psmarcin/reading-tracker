import { ok, tick, W, open, go, $, $$, store, click, until, jpeg } from './helpers.js';

// --- lookup-edition: the lookup prefers the edition matching the query (title, cover, pages). fetch is stubbed: no real network ---
const DOC = { title: 'The Glass Orchard', author_name: ['Mira Quell'], first_publish_year: 1998, number_of_pages_median: 400, cover_i: 1001,
  editions: { docs: [{ key: '/books/OL123M', title: 'Szklany sad', cover_i: 2002 }] } };
const calls = [];
let img = null;
const json = (body, status = 200) => new (W().Response)(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
// edition(url) answers the edition record request; the search and covers answer as usual
const stub = (edition) => { calls.length = 0; W().fetch = async (url) => { url = String(url); calls.push(url);
  if (url.startsWith('https://covers.openlibrary.org/')) return new (W().Response)(img, { headers: { 'content-type': 'image/jpeg' } });
  if (url.startsWith('https://openlibrary.org/books/')) return edition(url);
  return json({ docs: [DOC] }); }; };
const search = async (q) => { const f = $('form[data-act=lookup]'); f.q.value = q; f.requestSubmit(); await tick(); };
const rows = () => $$('#lookup-list button.hit');
const fresh = async () => { await go('#/'); await go('#/add'); };
const pick = async () => { await search('9780000000002'); await until(() => rows().length); await click(rows()[0]); };

export default async function () {
  img = await (await fetch(jpeg('#a73'))).arrayBuffer();
  await open('#/add');
  stub(() => json({ number_of_pages: 408 }));
  await search('9780000000002'); await until(() => rows().length);
  const fields = new URL(calls[0]).searchParams.get('fields').split(',');
  ok('edition: the search asks for the matching edition', ['key', 'editions', 'editions.key', 'editions.title', 'editions.cover_i'].every((f) => fields.includes(f)), fields.join());
  ok('edition: the row shows the edition title and cover', rows()[0].textContent.includes('Szklany sad') && !rows()[0].textContent.includes('The Glass Orchard') && rows()[0].querySelector('img')?.getAttribute('src') === 'https://covers.openlibrary.org/b/id/2002-S.jpg');

  await click(rows()[0]);
  const form = $('form.bookform');
  await until(() => $('#cover-prev img'));
  ok('edition: the pick fills the edition title and its own page count', form.elements.title.value === 'Szklany sad' && form.elements.totalPages.value === '408', form.elements.totalPages.value);
  ok('edition: one request for the edition record, then the edition cover', calls[1] === 'https://openlibrary.org/books/OL123M.json' && calls[2] === 'https://covers.openlibrary.org/b/id/2002-L.jpg?default=false', calls.join(' '));

  // the edition record fails or has no page count: the work's median stays
  for (const [name, answer] of [['fails', () => json({}, 500)], ['has no pages', () => json({ title: 'x' })]]) {
    await fresh(); stub(answer); await pick(); await until(() => $('#cover-prev img'));
    ok('edition: a record that ' + name + ' keeps the median', $('form.bookform').elements.totalPages.value === '400', $('form.bookform').elements.totalPages.value);
  }

  // audiobook: no edition request
  await fresh(); stub(() => json({ number_of_pages: 408 }));
  $('input[name=format][value=audio]').click(); await tick();
  await pick(); await until(() => $('#cover-prev img'));
  ok('edition: an audiobook makes no edition request', !calls.some((u) => u.includes('/books/')) && $('form.bookform').elements.title.value === 'Szklany sad', calls.join(' '));

  // Add tapped at once waits for the edition pages
  await fresh(); stub(() => new Promise((r) => setTimeout(() => r(json({ number_of_pages: 408 })), 300)));
  await pick();
  const n = store()?.books?.length ?? 0;
  $('form.bookform').requestSubmit(); await tick();
  await until(() => (store()?.books?.length ?? 0) === n + 1);
  ok('edition: Add tapped at once saves the edition page count', store().books[n].totalPages === 408 && store().books[n].title === 'Szklany sad', store().books[n].totalPages);
}
