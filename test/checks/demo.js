import { L, ok, open, txt, go, store, $, $$, imp } from './helpers.js';

export default async function () {
  // --- the example data file imports and shows what it promises ---
  localStorage.clear(); await open('#/settings');
  const demo = await (await fetch('../docs/demo/reading-tracker-demo.json')).text();
  await imp(demo);
  ok('example file imports', $('#backup-msg').textContent === 'Imported.' && store().books.length === JSON.parse(demo).books.length && !L.validateBlob(store()), $('#backup-msg').textContent);
  ok('example file covers formats and statuses', new Set(store().books.map((b) => b.format)).size === 3 && ['reading', 'finished', 'paused', 'dnf'].every((s) => store().books.some((b) => b.status === s)) && store().entries.some((e) => e.minutes != null) && store().settings.goals.length === 2);
  await go('#/'); ok('example file renders home', $$('button.book').length === 3 && txt().includes('Currently reading'));
  await go('#/shelf'); ok('example file renders shelf', $$('.grid a').length >= 9 && $$('details.fold summary').some((x) => x.textContent.startsWith('DNF')));

}
