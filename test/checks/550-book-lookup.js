import { ok, tick, W, D, open, go, $, $$, store, click, fill, until, idbAll, jpeg } from './helpers.js';

// --- book-lookup: search Open Library on the add form, pick a row to fill it. fetch is stubbed on the app window: no real network ---
const DOCS = { docs: [
  { title: 'The Glass Orchard', author_name: ['Mira Quell'], first_publish_year: 1998, number_of_pages_median: 312, cover_i: 1001 },
  { title: 'Orchard Winter', author_name: ['Tomas Vey', 'Ilse Brann'], first_publish_year: 2005, cover_i: 1002 }, // no pages
  { title: 'Glass Tides', author_name: ['Mira Quell'], number_of_pages_median: 288 }, // no year, no cover
] };
const calls = [];
// answer(url, init) gives the stub's reply; responses are made in the app's realm
const stub = (answer) => { calls.length = 0; W().fetch = async (url, init) => { calls.push({ url: String(url), init }); return answer(String(url), init); }; };
const json = (body, status = 200) => new (W().Response)(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
let img = null;
const image = () => new (W().Response)(img, { headers: { 'content-type': 'image/jpeg' } });
const net = (search, coverOk = true) => (url) => url.startsWith('https://covers.openlibrary.org/') ? (coverOk ? image() : new (W().Response)('', { status: 404 })) : search(url);
const search = async (q) => { const f = $('form[data-act=lookup]'); f.q.value = q; f.requestSubmit(); await tick(); };
const msg = () => $('#lookup-msg').textContent, rows = () => $$('#lookup-list button.hit');
const formMsg = () => $('form.bookform .msg');
const fresh = async () => { await go('#/'); await go('#/add'); }; // a new add form (the same hash would not re-render)
const offline = (v) => Object.defineProperty(W().navigator, 'onLine', { value: !v, configurable: true });

export default async function () {
  img = await (await fetch(jpeg('#3a7'))).arrayBuffer();
  await open('#/add');
  stub(net(() => json(DOCS)));
  ok('lookup: the add form has a search field above the book fields', !!$('form[data-act=lookup] input[type=search][name=q]') && !!($('form[data-act=lookup]').compareDocumentPosition($('form.bookform')) & 4));
  ok('lookup: the search field is 16px or larger (no iOS zoom)', parseFloat(W().getComputedStyle($('#lookup-q')).fontSize) >= 16, W().getComputedStyle($('#lookup-q')).fontSize);
  const q = $('#lookup-q'); q.value = 'glass'; q.dispatchEvent(new (W().Event)('input', { bubbles: true })); await tick(100);
  ok('lookup: typing alone sends nothing', calls.length === 0 && !rows().length);
  await search('');
  ok('lookup: an empty search asks for a title and sends nothing', calls.length === 0 && msg().includes('Type a title'));

  // a successful search
  await search('glass orchard'); await until(() => rows().length);
  const u = new URL(calls[0].url);
  ok('lookup: one request to Open Library carrying only the query', calls.length === 1 && u.origin + u.pathname === 'https://openlibrary.org/search.json' && u.searchParams.get('q') === 'glass orchard'
    && [...u.searchParams.keys()].sort().join() === 'fields,limit,q' && u.searchParams.get('limit') === '8', calls.map((c) => c.url).join(' '));
  ok('lookup: no cookies, no referrer, cancellable', calls[0].init.credentials === 'omit' && calls[0].init.referrerPolicy === 'no-referrer' && calls[0].init.signal instanceof W().AbortSignal);
  const r0 = rows()[0].textContent;
  ok('lookup: rows show title, author, year and pages', rows().length === 3 && r0.includes('The Glass Orchard') && r0.includes('Mira Quell') && r0.includes('1998') && r0.includes('312 pages') && rows()[1].textContent.includes('Tomas Vey, Ilse Brann') && !rows()[1].textContent.includes('pages'), rows().map((r) => r.textContent).join(' | '));
  ok('lookup: a row has the cover thumbnail, or the generated cover without one', rows()[0].querySelector('img')?.getAttribute('src') === 'https://covers.openlibrary.org/b/id/1001-S.jpg' && rows()[0].querySelector('img').getAttribute('referrerpolicy') === 'no-referrer' && !rows()[2].querySelector('img') && !!rows()[2].querySelector('.cover'));
  ok('lookup: rows are tap targets with touch-action manipulation', rows().every((r) => r.getBoundingClientRect().height >= 44 && W().getComputedStyle(r).touchAction === 'manipulation'));

  // a long title never widens the page
  stub(net(() => json({ docs: [{ title: 'A Very Long Made Up Title '.repeat(5) + 'Withaverylongwordthatdoesnotbreakanywhereatallreallytrulynever', author_name: ['Someone With A Long Name'] }] })));
  await search('long'); await until(() => rows().length);
  ok('lookup: a long title stays inside 390px', D().documentElement.scrollWidth <= 390 && rows()[0].getBoundingClientRect().right <= 390, D().documentElement.scrollWidth);

  // pick: paperback fills title, author, pages and the cover; nothing else
  stub(net(() => json(DOCS)));
  await search('glass'); await until(() => rows().length);
  await click(rows()[0]);
  let form = $('form.bookform');
  ok('pick: title, author and pages fill, the list folds away', form.elements.title.value === 'The Glass Orchard' && form.elements.author.value === 'Mira Quell' && form.elements.totalPages.value === '312' && !rows().length && !msg() && formMsg().textContent.includes('Filled in'));
  ok('pick: genre, series and source stay empty', form.elements.genre.value === '' && form.elements.seriesName.value === '' && form.elements.seriesNo.value === '' && form.elements.source.value === '');
  await until(() => $('#cover-prev img'));
  ok('pick: the cover is downloaded at L size and shown in the preview', calls.some((c) => c.url === 'https://covers.openlibrary.org/b/id/1001-L.jpg?default=false') && $('#cover-prev img')?.getAttribute('src').startsWith('data:image/jpeg') && !$('[data-act=cover-remove]').hidden);
  fill(form, { title: 'The Glass Orchard (2nd ed.)', totalPages: '320' });
  form.requestSubmit(); await until(() => store()?.books?.length);
  const b = store().books[0], stored = (await idbAll())[b.id];
  ok('pick: the filled fields stay editable and Add saves the edited values', b.title === 'The Glass Orchard (2nd ed.)' && b.author === 'Mira Quell' && b.totalPages === 320 && b.format === 'paper' && b.genre === '' && !b.series);
  ok('pick: the cover is stored like a chosen photo', b.cover === 'idb' && typeof stored === 'string' && stored.startsWith('data:image/jpeg'), b.cover);

  // Remove photo works on a looked-up cover
  await fresh(); stub(net(() => json(DOCS)));
  await search('glass'); await until(() => rows().length); await click(rows()[0]); await until(() => $('#cover-prev img'));
  await click('[data-act=cover-remove]');
  ok('pick: Remove photo brings the generated cover back', !$('#cover-prev img') && $('[data-act=cover-remove]').hidden);
  $('form.bookform').requestSubmit(); await until(() => store().books.length === 2);
  ok('pick: added without the removed cover', store().books[1].cover === null);

  // audiobook: title, author and cover only
  await fresh(); stub(net(() => json(DOCS)));
  await click('[name=format][value=audio]');
  await search('glass'); await until(() => rows().length); await click(rows()[0]);
  form = $('form.bookform');
  ok('pick: an audiobook gets title and author but no pages or duration', form.elements.title.value === 'The Glass Orchard' && form.elements.totalh.value === '' && form.elements.totalm.value === '' && form.elements.totalPages.value === '');
  await until(() => $('#cover-prev img'));
  ok('pick: an audiobook still gets the cover', !!$('#cover-prev img'));

  // a result without pages leaves Total pages alone
  await fresh(); stub(net(() => json(DOCS)));
  fill($('form.bookform'), { totalPages: '50' });
  await search('orchard'); await until(() => rows().length); await click(rows()[1]);
  ok('pick: a result without pages keeps the typed total', $('form.bookform').elements.totalPages.value === '50' && $('form.bookform').elements.author.value === 'Tomas Vey, Ilse Brann');

  // Add tapped before the cover arrives: it waits for the download, then saves with the cover
  await fresh(); stub(net(() => json(DOCS))); const fast = W().fetch;
  W().fetch = async (url, init) => { if (String(url).startsWith('https://covers.openlibrary.org/')) await new Promise((r) => setTimeout(r, 300)); return fast(url, init); };
  await search('glass'); await until(() => rows().length); await click(rows()[0]);
  form = $('form.bookform'); const before = store().books.length;
  form.requestSubmit(); await tick();
  ok('slow cover: Add shows it is busy while the cover arrives', form.querySelector('.row button').textContent === 'Adding…');
  await until(() => store().books.length === before + 1);
  ok('slow cover: the book is saved with the cover', store().books[before].cover === 'idb', store().books[before].cover);

  // the cover fails while Add waits: saved once, without a cover, button back to Add
  await fresh(); stub(net(() => json(DOCS))); const okNet = W().fetch;
  W().fetch = async (url, init) => { if (String(url).startsWith('https://covers.openlibrary.org/')) { await new Promise((r) => setTimeout(r, 300)); throw new TypeError('Load failed'); } return okNet(url, init); };
  await search('glass'); await until(() => rows().length); await click(rows()[0]);
  form = $('form.bookform'); let n0 = store().books.length;
  form.requestSubmit(); await tick(); form.requestSubmit(); await tick(); // a second tap while waiting
  await until(() => store().books.length > n0); await tick(400);
  ok('slow cover fails: Add waits, then saves once without the cover', store().books.length === n0 + 1 && store().books[n0].cover === null && store().books[n0].title === 'The Glass Orchard', store().books.length - n0);

  // leaving the form while Add waits adds nothing
  await fresh(); stub(net(() => json(DOCS))); const okNet2 = W().fetch;
  W().fetch = async (url, init) => { if (String(url).startsWith('https://covers.openlibrary.org/')) await new Promise((r) => setTimeout(r, 300)); return okNet2(url, init); };
  await search('glass'); await until(() => rows().length); await click(rows()[0]);
  n0 = store().books.length;
  $('form.bookform').requestSubmit(); await tick(); await go('#/'); await tick(500);
  ok('slow cover: Cancel while Add waits adds nothing', store().books.length === n0, store().books.length - n0);

  // the cover fails: form filled, message, added without a cover
  await fresh(); stub(net(() => json(DOCS), false));
  await search('glass'); await until(() => rows().length); await click(rows()[0]);
  await until(() => formMsg().textContent.includes('cover could not be loaded'));
  form = $('form.bookform');
  ok('cover fails: the form stays filled and says so', formMsg().textContent.includes('cover could not be loaded') && form.elements.title.value === 'The Glass Orchard' && form.elements.totalPages.value === '312' && !$('#cover-prev img'));
  const n = store().books.length;
  form.requestSubmit(); await until(() => store().books.length === n + 1);
  ok('cover fails: Add saves the book without a cover', store().books[n].title === 'The Glass Orchard' && store().books[n].cover === null);

  // no results, network and HTTP errors: plain messages, never an empty list
  await fresh();
  stub(() => json({ docs: [] })); await search('zzzz'); await until(() => msg().includes('No books'));
  ok('lookup: no results says so', msg().includes('No books found') && !rows().length);
  stub(() => { throw new TypeError('Load failed'); }); await search('glass'); await until(() => msg().includes('did not work'));
  ok('lookup: a network error says so', msg().includes('did not work') && !rows().length);
  stub(() => json({}, 500)); await search('glass'); await until(() => msg().includes('did not work'));
  ok('lookup: a server error says so', msg().includes('did not work') && !rows().length);

  // offline: a message and no request
  stub(() => json(DOCS)); offline(true);
  await search('glass');
  ok('lookup: offline says it needs a connection and sends nothing', msg().includes('needs a connection') && calls.length === 0 && !rows().length);
  offline(false);

  // a new search cancels the earlier one; its late answer never shows
  stub((url) => new URL(url).searchParams.get('q') === 'glass'
    ? new Promise((r) => setTimeout(() => r(json({ docs: [{ title: 'Late Glass Answer', author_name: ['Nobody'] }] })), 300)) // ignores the abort, like a slow server
    : json({ docs: [{ title: 'Orchard Answer', author_name: ['Somebody'] }] }));
  await search('glass'); await search('orchard'); await tick(450);
  ok('lookup: a second search cancels the first', calls.length === 2 && calls[0].init.signal.aborted === true && calls[1].init.signal.aborted === false);
  ok('lookup: the late answer of the first search never shows', rows().length === 1 && rows()[0].textContent.includes('Orchard Answer') && !D().body.textContent.includes('Late Glass Answer'));

  // a body still loading when a new search starts is aborted too; that failure must not take over the new search
  stub((url, init) => { if (new URL(url).searchParams.get('q') !== 'slow') return new Promise((r) => setTimeout(() => r(json({ docs: [{ title: 'Fresh Answer', author_name: ['Somebody'] }] })), 200));
    const r = json({ docs: [] }); r.json = () => new Promise((_, no) => init.signal.addEventListener('abort', () => no(new DOMException('aborted', 'AbortError')))); return r; }); // like fetch: the body read fails at abort
  await search('slow'); await tick(60); await search('fresh'); await tick(450);
  ok('lookup: an aborted body read of the first search does not spoil the second', rows().length === 1 && rows()[0].textContent.includes('Fresh Answer') && !msg().includes('did not work') && !msg().includes('Searching'), msg());

  // manual add still works with no lookup, offline and with fetch failing
  await fresh(); stub(() => { throw new TypeError('offline'); }); offline(true);
  fill($('form.bookform'), { title: 'Hand Typed', author: 'Ann Other', totalPages: '200' }); $('form.bookform').requestSubmit();
  await until(() => store().books.some((x) => x.title === 'Hand Typed'));
  const h = store().books.find((x) => x.title === 'Hand Typed');
  ok('manual: adding by hand works offline without a lookup', h && h.author === 'Ann Other' && h.totalPages === 200 && h.cover === null && calls.length === 0);
  offline(false);

  // the edit form has no lookup
  await go('#/edit/' + h.id);
  ok('lookup: the edit form has no search field', !!$('form[data-act=edit]') && !$('form[data-act=lookup]'));

  // the service worker leaves other origins alone, so lookup answers and covers are never cached
  const sw = await (await fetch('../../sw.js')).text();
  ok('lookup: sw.js skips other origins and names no lookup host', sw.includes('url.origin !== location.origin) return;') && !/openlibrary|archive\.org/.test(sw));
}
