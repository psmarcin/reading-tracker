import { L, ok, tick, W, open, txt, go, $, click, today, v2 } from './helpers.js';

export default async function () {
  // --- backup reminder ---
  localStorage.removeItem('reading-tracker-exported');
  // 10 pages a day: each day meets the 10-page goal
  const seedDays = (n, pagesADay = 10) => v2([{ id: 'z', title: 'Z', totalPages: 900, createdOn: L.addDays(today, -40) }],
    Array.from({ length: n }, (_, i) => ({ bookId: 'z', date: L.addDays(today, i - n), page: pagesADay * (i + 1) })));
  localStorage.setItem('reading-tracker', JSON.stringify(seedDays(3))); await open('#/');
  ok('backup: first week quiet', !$('.remind'));
  localStorage.setItem('reading-tracker', JSON.stringify(seedDays(7, 5))); await open('#/');
  ok('backup: days under the goal do not count', !$('.remind'));
  localStorage.setItem('reading-tracker', JSON.stringify(seedDays(7))); await open('#/');
  ok('backup: never exported after a week', $('.remind')?.textContent.includes('No backup yet'));
  localStorage.setItem('reading-tracker-exported', L.addDays(today, -7)); await open('#/');
  ok('backup: a week old is quiet', !$('.remind'));
  localStorage.setItem('reading-tracker-exported', L.addDays(today, -8)); await open('#/');
  ok('backup: old backup', $('.remind')?.textContent.includes('Last backup 8 days ago') && $('.remind [data-act=export]')?.textContent === 'Back up now', $('.remind')?.textContent);
  W().navigator.canShare = () => true; W().navigator.share = async () => {}; // the user picks "Save to Files"
  await click('.remind [data-act=export]'); await tick(60);
  ok('backup: gone after export', !$('.remind') && localStorage.getItem('reading-tracker-exported') === today);
  await go('#/settings');
  ok('backup: settings line', txt().includes('Last backup today'));

}
