import { L, ok, D, open, $, today } from './helpers.js';

export default async function () {
  // --- home render: long goal percentages fit the ring, estimates stay on one line ---
  {
    let d = L.emptyData();
    d.books.push(L.newBook({ id: 'big', title: 'Big day', author: 'A', format: 'paper', totalPages: 900, startPage: 0, createdOn: L.addDays(today, -10) }));
    for (let i = 5; i >= 1; i--) d = L.logEntry(d, 'big', L.addDays(today, -i), 20 * (6 - i), 15);
    d = L.logEntry(d, 'big', today, 260, 30); // 160 pages today against 10 pages: 1600%
    localStorage.setItem('reading-tracker', JSON.stringify(d)); await open('#/');
    const ring = $('.ring'), lab = $('.ring b');
    const rg = D().createRange(); rg.selectNodeContents(lab); const tw = rg.getBoundingClientRect().width;
    ok('ring label fits at 1600%', lab.textContent === '1600%' && tw <= ring.clientWidth * 0.72, lab.textContent + ' ' + Math.round(tw) + '/' + ring.clientWidth);
    const est = $('button.book .nw');
    ok('estimate kept on one line', !est || est.getClientRects().length === 1);
  }
}
