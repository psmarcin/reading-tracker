// Browser checks in WebKit (Safari's engine), against the app served locally by a small node:http server.
// Usage (from the repo root): node test/run.mjs [--update] [--only a,b] [--shards N]
//   --update    also runs the service-worker update check (copies the app to a temp dir)
//   --only a,b  only these check modules, by name without the number (e.g. --only calendar,goalstab); skips themes, motion and axe
//   --shards N  split the numbered modules over N pages that run at once (default: SHARDS below); 1 = one page, in order
import { cpSync, mkdtempSync, appendFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { createServer } from 'node:net';
import { createServer as createHttpServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { webkit } from 'playwright';
import { a11y } from './a11y.mjs';

const root = new URL('..', import.meta.url).pathname;
const APP_FILES = ['index.html', 'js', 'style.css', 'sw.js', 'manifest.webmanifest', 'icons'];
const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? null : process.argv[i + 1] ?? ''; };
// ponytail: limits from measured runs (slowest module, sync, about 22 s alone); raise them if a slow machine times out a healthy module
const LIMIT = 60000; // ms one check module may take before smoke.html reports it and stops
const SHARDS = 4; // pages at once for the full run; each has its own storage, so modules cannot see each other
const ONLY = arg('--only'), shards = Math.max(1, Number(arg('--shards') ?? SHARDS) || 1);
const numbered = async () => (await readdir(join(root, 'test/checks'))).filter((f) => /^\d+-.*\.js$/.test(f)).sort().map((f) => f.replace(/^\d+-/, '').replace(/\.js$/, ''));

// a free port each run, so checks from parallel sessions do not hit each other's server
const freePort = () => new Promise((res, rej) => { const s = createServer(); s.on('error', rej); s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };

// a tiny static server: no caching headers beyond no-cache, so the service-worker update check sees each file as it is on disk
async function serve(dir, port) {
  const base = resolve(dir);
  const server = createHttpServer(async (req, res) => {
    try {
      let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (path.endsWith('/')) path += 'index.html';
      // the check modules, found by listing the folder, so adding one needs no edit to a list (see test/smoke.html)
      if (path === '/test/checks/index.json') return void res.writeHead(200, { 'Content-Type': TYPES['.json'], 'Cache-Control': 'no-cache' }).end(JSON.stringify((await readdir(join(base, 'test/checks'))).filter((f) => f.endsWith('.js') && f !== 'helpers.js').sort()));
      const file = resolve(base, '.' + path);
      if (file !== base && !file.startsWith(base + sep)) throw new Error('outside');
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(body);
    } catch { res.writeHead(404).end('not found'); }
  });
  await new Promise((res, rej) => { server.on('error', rej); server.listen(port, '127.0.0.1', res); });
  return { kill: () => { server.close(); server.closeAllConnections(); } };
}

// one smoke.html page in its own browser context (own storage); `count` modules bound the wait. Never throws: a page that does not
// finish is a FAIL line naming the module it was running. Returns the PASS/FAIL lines, without DONE.
async function smoke(browser, query, count, colorScheme = 'light', reducedMotion = 'reduce') {
  // reduced motion keeps the main checks off the screen slide (it runs async); ?motion checks the slide itself
  const context = await browser.newContext({ colorScheme, reducedMotion }), page = await context.newPage();
  // the checks never reach the real network: anything not served here is refused, so a missed stub fails loudly (book lookup thumbnails, covers)
  await context.route((u) => /^https?:$/.test(u.protocol) && u.hostname !== '127.0.0.1', (r) => r.abort());
  page.on('dialog', (d) => { console.log('dialog:', d.message()); d.dismiss(); });
  page.on('pageerror', (e) => console.log('page error:', e.message));
  try {
    await page.goto(`http://127.0.0.1:${MAIN_PORT}/test/smoke.html${query}${query ? '&' : '?'}limit=${LIMIT}`);
    // a safety net only: smoke.html stops a module at LIMIT itself, so this fires only when the page stops answering
    const done = await page.waitForFunction(() => document.getElementById('out').textContent.includes('DONE'), null, { timeout: count * LIMIT + 60000 }).then(() => true, () => false);
    const read = (fn) => Promise.race([page.evaluate(fn), new Promise((r) => setTimeout(() => r(null), 5000))]).catch(() => null);
    const lines = ((await read(() => document.getElementById('out').textContent)) ?? '').split('\n').filter((l) => l && l !== 'DONE' && l !== 'RUNNING');
    if (!done) lines.push(`FAIL smoke did not finish ${query} (running: ${(await read(() => document.getElementById('out').dataset.running)) ?? 'unknown'})`);
    if (process.env.CHECK_TIMES) console.log('times', query, (await read(() => document.getElementById('out').dataset.times)) ?? '');
    return lines;
  } finally { await context.close().catch(() => {}); }
}

// a deploy must show "New version ready", Reload must start it, and nothing else may prompt
async function update(browser) {
  const dir = mkdtempSync(join(tmpdir(), 'rt-update-'));
  for (const f of APP_FILES) cpSync(join(root, f), join(dir, f), { recursive: true });
  const port = await freePort(), server = await serve(dir, port), out = [];
  const ok = (n, c) => out.push((c ? 'PASS ' : 'FAIL ') + 'update: ' + n);
  const page = await (await browser.newContext()).newPage();
  const shown = () => page.evaluate(() => !document.getElementById('update').hidden);
  try {
    await page.goto(`http://127.0.0.1:${port}/`);
    await page.evaluate(() => navigator.serviceWorker.ready);
    if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) await page.reload();
    ok('controlled by the service worker', await page.evaluate(() => !!navigator.serviceWorker.controller));
    await page.reload(); await page.waitForTimeout(2500);
    ok('no prompt without a deploy', !(await shown()));
    appendFileSync(join(dir, 'style.css'), '\n/* deploy-marker */\n');
    await page.reload();
    await page.waitForFunction(() => !document.getElementById('update').hidden, null, { timeout: 10000 }).catch(() => {});
    const prompt = await shown();
    ok('prompt after a deploy', prompt);
    if (!prompt) { ok('reload starts the new version :: skipped, no prompt to tap', false); return out; }
    try {
      await Promise.all([page.waitForNavigation(), page.click('#update button')]);
      await page.waitForTimeout(1500);
      ok('reload starts the new version', await page.evaluate(async () => (await (await caches.open('reading-tracker')).match(new URL('style.css', location.href).pathname).then((r) => r.text())).includes('deploy-marker')));
    } catch (e) { ok('reload starts the new version :: ' + String(e.message).split('\n')[0], false); return out; }
    await page.reload(); await page.waitForTimeout(2500);
    ok('no prompt on the next open', !(await shown()));
  } catch (e) { ok('update check stopped :: ' + String(e.message).split('\n')[0], false); // a report, never an uncaught throw
  } finally { server.kill(); rmSync(dir, { recursive: true, force: true }); }
  return out;
}

const MAIN_PORT = await freePort();
const server = await serve(root, MAIN_PORT);
const browser = await webkit.launch();
let lines = [];
try {
  if (ONLY) {
    const names = ONLY.split(',').filter(Boolean);
    lines = await smoke(browser, '?only=' + names.join(','), names.length);
  } else {
    // the numbered modules dealt round-robin over the shards (spreads the slow ones without timing data), all pages at once
    const all = await numbered(), groups = Array.from({ length: Math.min(shards, all.length) }, (_, i) => all.filter((_, j) => j % shards === i));
    const parts = await Promise.all(groups.map((g) => (shards === 1 ? smoke(browser, '', g.length) : smoke(browser, '?only=' + g.join(','), g.length))));
    lines = parts.flat();
    lines.push(...(await smoke(browser, '?themes', 1, 'dark'))); // the theme checks again, in a phone set to dark
    lines.push(...(await smoke(browser, '?motion', 1, 'light', 'no-preference'))); // the screen slide, with motion allowed
    lines.push(...(await a11y(browser, MAIN_PORT))); // axe-core on each main screen, light and dark
  }
  if (process.argv.includes('--update')) lines.push(...(await update(browser)));
} finally { await browser.close(); server.kill(); }
const bad = lines.filter((l) => l.startsWith('FAIL') || l.startsWith('ERROR'));
const pass = lines.filter((l) => l.startsWith('PASS')).length;
for (const l of bad) console.log(l);
const at = lines.findIndex((l) => l.startsWith('ERROR')); // the stack follows on the next lines
if (at >= 0) console.log(lines.slice(at + 1).join('\n'));
console.log(`${pass} passed, ${bad.length} failed`);
process.exit(bad.length || !pass ? 1 : 0);
