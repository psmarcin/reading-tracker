// Release notes for the newest version in js/changes.js: its items, then the commit subjects since the previous v* tag.
//   node test/release-notes.mjs            the notes, as markdown
//   node test/release-notes.mjs --version  the version alone
//   --at <ref>  notes as of that commit (default HEAD); `just release` passes the GitHub tag so both hosts match
// Used by the deploy job in .github/workflows/checks.yml (GitHub release) and `just release` (the self-hosted git host). Changes nothing.
import { execFileSync } from 'node:child_process';
import { CHANGES } from '../js/changes.js';

const { version, items } = CHANGES[0];
if (process.argv.includes('--version')) {
  console.log(version);
} else {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const i = process.argv.indexOf('--at'), at = i > 0 ? process.argv[i + 1] : 'HEAD';
  let prev = '';
  try { prev = git('describe', '--tags', '--abbrev=0', '--match', 'v*', '--exclude', 'v' + version, at); } catch { /* no earlier release */ }
  const code = prev ? git('log', '--no-merges', '--format=- %s', prev + '..' + at) || '- No code changes.' : 'First tagged release.';
  console.log([...items.map((s) => '- ' + s), '', '## Code', '', code].join('\n'));
}
