// Run with: node --test test/files.test.js
// sw.js FILES is the offline cache; a file left out of it is missing offline and never triggers the update prompt.
// The deploy step in checks.yml copies the app into _site; a top-level path left out of its cp line is never served.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const list = (dir) => readdirSync(new URL(dir, root));

const FILES = JSON.parse(read('sw.js').match(/const FILES = (\[.*?\]);/s)[1].replace(/'/g, '"'));
const served = [
  'index.html', 'style.css', 'manifest.webmanifest',
  ...list('js').filter((f) => f.endsWith('.js') && !f.endsWith('.test.js')).map((f) => 'js/' + f),
  ...list('icons').filter((f) => statSync(new URL('icons/' + f, root)).isFile()).map((f) => 'icons/' + f), // icons/splash/ (launch images) is deployed, not precached
];

test('sw.js FILES names every app file', () => {
  const have = new Set(FILES.map((f) => (f === './' ? 'index.html' : f)));
  const missing = served.filter((f) => !have.has(f));
  assert.deepEqual(missing, [], 'missing from sw.js FILES: ' + missing.join(', '));
});

test('sw.js FILES names only files that exist', () => {
  const gone = FILES.filter((f) => f !== './' && !served.includes(f));
  assert.deepEqual(gone, [], 'in sw.js FILES but not an app file: ' + gone.join(', '));
});

test('the deploy step copies every top-level path the app needs', () => {
  const line = read('.github/workflows/checks.yml').split('\n').find((l) => /^\s*cp -r .* _site\/\s*$/.test(l));
  assert.ok(line, 'no "cp -r ... _site/" line in checks.yml');
  const copied = new Set(line.trim().split(/\s+/).slice(2, -1));
  const needed = new Set(['sw.js', ...served.map((f) => f.split('/')[0])]);
  const missing = [...needed].filter((p) => !copied.has(p));
  assert.deepEqual(missing, [], 'deploy cp line is missing: ' + missing.join(', '));
});

// colour-tokens: a colour is declared once, in the palette at the top of style.css; everything else uses tokens
const COLOUR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|lab|lch)\(/;
const palette = Object.fromEntries([...read('style.css').matchAll(/--([a-z0-9-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));

test('style.css declares colour literals only in its palette', () => {
  const css = read('style.css'), start = css.indexOf('/* palette */'), end = css.indexOf('/* roles: light, dark */');
  assert.ok(start > 0 && end > start, 'palette block markers');
  const outside = (css.slice(0, start) + css.slice(end)).split('\n').filter((l) => COLOUR.test(l.replace(/\/\*.*?\*\//g, '')));
  assert.deepEqual(outside, []);
  const values = Object.values(palette);
  assert.equal(new Set(values).size, values.length, 'each palette colour once');
});

test('app scripts declare no colours (generated cover colours excepted)', () => {
  const bad = list('js').filter((f) => f.endsWith('.js') && !f.endsWith('.test.js')).flatMap((f) => read('js/' + f).split('\n')
    .filter((l) => COLOUR.test(l) && !l.startsWith('const COVERS = ')).map((l) => f + ': ' + l.trim()));
  assert.deepEqual(bad, []);
});

test('index.html and the manifest use palette colours', () => {
  const vals = new Set(Object.values(palette));
  const metas = [...read('index.html').matchAll(/name="theme-color" content="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
  const man = JSON.parse(read('manifest.webmanifest'));
  for (const c of [...metas, man.background_color, man.theme_color]) assert.ok(vals.has(c), c + ' is not in the palette');
  assert.deepEqual(metas, [palette.white, palette['navy-950']]);
});
