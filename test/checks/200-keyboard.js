import { L, ok, tick, D, open, sh, click, today, save } from './helpers.js';

export default async function () {
  // --- keyboard up: Save stays visible and tappable in the log window ---
  {
    let dd = L.emptyData();
    dd.books.push(L.newBook({ id: 'kb', title: 'Keyboard test', author: 'A', format: 'audio', totalPages: 1230, startPage: 0, createdOn: L.addDays(today, -3) }));
    dd = L.logEntry(dd, 'kb', L.addDays(today, -1), 343, 19);
    localStorage.setItem('reading-tracker', JSON.stringify(dd)); await open('#/');
    await click('[data-act=log-book][data-id="kb"]');
    await tick(300); // a fresh page's first visualViewport events run lift(), which would reset the values set below
    sh().style.setProperty('--kb', '330px'); sh().style.setProperty('--vvh', '500px'); await tick(60);
    const save = sh().querySelector('.actions .save'), sr = save.getBoundingClientRect(), dr = sh().getBoundingClientRect();
    const hit = D().elementFromPoint(sr.left + sr.width / 2, sr.top + sr.height / 2);
    ok('keyboard: Save pinned inside the visible sheet', sr.bottom <= dr.bottom + 1 && dr.bottom <= 844 - 330 + 1 && (hit === save || save.contains(hit)), Math.round(sr.bottom) + ' ' + Math.round(dr.bottom));
    sh().close(); await tick();
  }
}
