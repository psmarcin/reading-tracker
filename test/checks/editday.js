import { L, ok, tick, open, store, $, toast, click, today, yest, d2, d3, v2 } from './helpers.js';

export default async function () {
  // --- edit a logged day: 300 Mon, 340 Tue, 360 Wed ---
  const ed = v2([{ id: 'e', title: 'Edit me', totalPages: 500, createdOn: L.addDays(today, -10) }],
    [[d3, 300, 40], [d2, 340], [yest, 360]].map(([date, page, minutes = null]) => ({ bookId: 'e', date, page, minutes })));
  localStorage.setItem('reading-tracker', JSON.stringify(ed)); await open('#/book/e');
  await click('tr[data-date="' + d2 + '"] button.cell');
  let f2 = $('form[data-act=edit-day-save]'); f2.day.value = '370'; f2.requestSubmit(); await tick();
  ok('edit: invalid change', $('form[data-act=edit-day-save] .msg').textContent.includes('between 300 and 360') && store().entries.find((e) => e.date === d2).page === 340);
  f2 = $('form[data-act=edit-day-save]'); f2.day.value = '330'; f2.requestSubmit(); await tick();
  const reads = L.bookLog(store(), store().books[0]);
  ok('edit: correct a typo', reads.find((r) => r.date === d2).read === 30 && reads.find((r) => r.date === yest).read === 30 && !$('form[data-act=edit-day-save]') && toast().textContent.includes('Updated'));
  await click('[data-act=undo]');
  ok('edit: undo', store().entries.find((e) => e.date === d2).page === 340);
  await click('tr[data-date="' + d3 + '"]'); 
  ok('edit: tapping the row opens it', !!$('form[data-act=edit-day-save]'));
  await click('[data-act=edit-day-cancel]');
  await click('tr[data-date="' + d3 + '"] button.cell'); f2 = $('form[data-act=edit-day-save]'); f2.day.value = '310'; f2.requestSubmit(); await tick();
  ok('edit: minutes stay when only the page changes', store().entries.find((e) => e.date === d3).page === 310 && store().entries.find((e) => e.date === d3).minutes === 40);

}
