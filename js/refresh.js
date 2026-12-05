import * as Sync from './sync.js';
import { showToast, view, render } from './ui.js';

// Pull to refresh on Today: drag down from the top of the page to sync now (send what waits, then fetch a newer copy).
// Touch events, not pointer events: iOS cancels the pointer once the page starts its top bounce. Only while sync is on.
const PULL = 70; // px of (halved) drag that triggers a refresh
const ptr = document.getElementById('ptr');
let y0 = null, dy = 0, busy = false;

export const canPull = () => !busy && !!Sync.state() && (location.hash.split('/')[1] ?? '') === '' && scrollY <= 0 && ![...document.querySelectorAll('dialog')].some((d) => d.open);

// the indicator follows the finger; past PULL it is ready, and letting go refreshes
export function drag(d) {
  dy = Math.max(0, d);
  ptr.hidden = dy === 0;
  ptr.style.setProperty('--pull', Math.min(dy / PULL, 1));
  ptr.classList.toggle('ready', dy >= PULL);
}
export async function release() {
  const go = dy >= PULL;
  if (!go) { drag(0); return; }
  busy = true;
  ptr.classList.add('spin');
  const said = await Sync.syncNow();
  ptr.classList.remove('spin', 'ready');
  drag(0);
  busy = false;
  if (said) showToast(said);
}

// Sync now in Settings, for computers (no pull to refresh) and anyone else; data-act handlers are merged by app.js
export const actions = {
  async 'sync-now'() {
    if (view.syncing) return;
    view.syncing = true;
    render();
    const said = await Sync.syncNow();
    view.syncing = false;
    render();
    if (said) showToast(said);
  },
};

addEventListener('touchstart', (e) => { y0 = e.touches.length === 1 && canPull() ? e.touches[0].clientY : null; }, { passive: true });
addEventListener('touchmove', (e) => { if (y0 !== null) drag((e.touches[0].clientY - y0) / 2); }, { passive: true });
addEventListener('touchend', () => { if (y0 === null) return; y0 = null; release(); });
addEventListener('touchcancel', () => { y0 = null; if (!busy) drag(0); });
