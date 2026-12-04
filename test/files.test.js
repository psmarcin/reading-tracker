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
