import { ok, D, open, txt, go } from './helpers.js';

export default async function () {
  { // Reduce Motion (this run): no transition at all
    await open('#/'); const calls = { n: 0 }, orig = D().startViewTransition;
    if (orig) D().startViewTransition = function (cb) { calls.n++; return orig.call(this, cb); };
    ok('Reduce Motion is on in this run', matchMedia('(prefers-reduced-motion: reduce)').matches);
    await go('#/log');
    ok('slide: with Reduce Motion the Reading log appears at once, no transition', calls.n === 0 && txt().includes('Reading log'));
  }
}
