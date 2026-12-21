import { L, ok, tick, D, open, $, click, today, v2, store } from './helpers.js';
import { CHANGES } from '../../js/changes.js';

// --- whats-new: the sheet after an update, once per version; silent on a fresh install; reopened from Settings ---
export default async function () {
  const SEEN = 'reading-tracker-seen', dlg = () => D().getElementById('news'), top = CHANGES[0];
  const books = () => localStorage.setItem('reading-tracker', JSON.stringify(v2([{ id: 'a', title: 'Old Book', author: 'A', totalPages: 300, createdOn: L.addDays(today, -9) }], [])));

  // fresh install: no books, no seen version
  localStorage.removeItem(SEEN);
  await open('#/');
  ok('whats-new: a fresh install shows no sheet', !dlg().open);
  ok('whats-new: a fresh install records the version', localStorage.getItem(SEEN) === top.version, localStorage.getItem(SEEN));

  // first open after the feature: books, no seen version
  books(); localStorage.removeItem(SEEN);
  await open('#/');
  ok('whats-new: saved books and no seen version show the newest items', dlg().open && top.items.every((s) => dlg().textContent.includes(s)), dlg().textContent);
  ok('whats-new: the sheet is focused, not its button', D().activeElement === dlg());
  ok('whats-new: the version is recorded as it shows', localStorage.getItem(SEEN) === top.version);
  await click('[data-act=news-close]'); await tick();
  ok('whats-new: Close dismisses the sheet', !dlg().open);
  await open('#/');
  ok('whats-new: the next open shows no sheet', !dlg().open);

  // an update from an older version (one no longer listed): the newest entry
  localStorage.setItem(SEEN, '2000.01.01');
  await open('#/');
  ok('whats-new: after an update the sheet shows', dlg().open && dlg().querySelectorAll('h3').length === 1);
  dlg().dispatchEvent(new MouseEvent('click', { bubbles: true })); await tick(); // a tap on the backdrop targets the dialog itself
  ok('whats-new: a tap on the backdrop closes it', !dlg().open);

  // another dialog up on open (a paused book back): nothing recorded, the next open shows it
  const d = store(); d.books[0].status = 'paused'; d.books[0].pausedUntil = today; localStorage.setItem('reading-tracker', JSON.stringify(d));
  localStorage.setItem(SEEN, '2000.01.01');
  await open('#/');
  ok('whats-new: not over the paused-book message', D().getElementById('back').open && !dlg().open);
  ok('whats-new: then not recorded', localStorage.getItem(SEEN) === '2000.01.01');
  await open('#/');
  ok('whats-new: the next open shows it', dlg().open);
  await click('[data-act=news-close]');

  // Settings: the version and a way back to the notes
  await open('#/settings');
  ok('whats-new: Settings names the version', D().getElementById('app').textContent.includes('Version ' + top.version));
  await click('[data-act=news]'); await tick();
  ok('whats-new: Settings reopens the sheet, current version first', dlg().open && dlg().textContent.includes(top.items[0]));
  await click('[data-act=news-close]');
  ok('whats-new: no handler clash left the settings screen broken', !!$('[data-act=goals-back]'));
}
