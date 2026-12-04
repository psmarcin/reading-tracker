// Accessibility checks: axe-core on each main screen, in light and dark. Fails on serious or critical violations only.
// Called by test/run.mjs with the browser and the port of the static server.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const demoScript = new URL('./make-demo.mjs', import.meta.url).pathname;
const localDate = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-').replace(/^(\d{2})(\d{2})-/, '$1$2-'); };

// the demo data (every format and status) is the fixture, so every screen has something to show
function demoBlob() {
  const dir = mkdtempSync(join(tmpdir(), 'rt-a11y-'));
  try { execFileSync('node', [demoScript, localDate(), join(dir, 'd.json')]); return readFileSync(join(dir, 'd.json'), 'utf8'); }
  finally { rmSync(dir, { recursive: true, force: true }); }
}

export async function a11y(browser, port) {
  const out = [], blob = demoBlob(), reading = JSON.parse(blob).books.find((b) => b.status === 'reading').id;
  const screens = [
    ['Paused-book dialog', '#/', null, (page) => page.click('[data-act=back-close]')], // the demo has a paused book due back; it opens on load
    ['Today', '#/'], ['Shelf', '#/shelf'], ['Book page', '#/book/' + reading], ['Calendar', '#/calendar'],
    ['Calendar (Books)', '#/calendar', (page) => page.click('[data-act=cal-mode][data-mode=books]')], ['Settings', '#/settings'], ['Add book', '#/add'],
    ['Log sheet', '#/', (page) => page.click('[data-act=log-book]')],
  ];
  for (const scheme of ['light', 'dark']) {
    const ctx = await browser.newContext({ colorScheme: scheme, reducedMotion: 'reduce', serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log('a11y page error:', e.message));
    await page.addInitScript((b) => { if (!localStorage.getItem('reading-tracker')) localStorage.setItem('reading-tracker', b); }, blob);
    await page.goto(`http://127.0.0.1:${port}/index.html`);
    await page.addScriptTag({ path: axePath });
    for (const [name, hash, before, after] of screens) {
      await page.evaluate((h) => { if (location.hash === h) location.hash = '#/x'; location.hash = h; }, hash);
      await page.waitForTimeout(150);
      if (before) { await before(page); await page.waitForTimeout(150); }
      const found = await page.evaluate(async () => {
        const r = await axe.run(document, { resultTypes: ['violations'] });
        return r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
          .map((v) => ({ id: v.id, impact: v.impact, targets: v.nodes.map((n) => n.target.join(' ') + ' :: ' + (n.any[0]?.message || n.failureSummary || '').split('\n')[0]) }));
      });
      const label = `a11y ${scheme}: ${name}`;
      if (!found.length) out.push('PASS ' + label);
      else for (const v of found) out.push(`FAIL ${label}: ${v.id} (${v.impact}) ${v.targets.slice(0, 5).join(' | ')}`);
      if (after) await after(page); else if (before) await page.keyboard.press('Escape'); // close the sheet for the next screen
    }
    await ctx.close();
  }
  return out;
}
