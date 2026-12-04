import * as L from './logic.js';
import { data, save, hooks } from './store.js';
import { today } from './ui.js';

// App icon badge: 1 while today's goal is not met. Opt-in (settings.badge), needs notification permission (the app sends none).
// Everything is best effort: no support or no permission never breaks the app.

export const supported = () => 'setAppBadge' in navigator;
const granted = () => typeof Notification !== 'undefined' && Notification.permission === 'granted';

export function update() {
  try {
    if (!supported()) return;
    if (data.settings.badge === true && granted() && L.badgeCount(L.dayProgress(data), today())) navigator.setAppBadge(1)?.catch?.(() => {});
    else navigator.clearAppBadge?.()?.catch?.(() => {});
  } catch { /* unsupported or refused: nothing to show */ }
}

// turn on from a tap: ask permission first; resolves '' when on, else a message for the reader
export async function enable() {
  try {
    if (typeof Notification === 'undefined') return 'This phone cannot show a badge here.';
    const p = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (p !== 'granted') return 'Not allowed: turn on notifications for this app in the iPhone settings, then try again.';
  } catch { return 'Could not ask for permission.'; }
  data.settings.badge = true;
  save(); // the saved hook updates the badge
  update();
  return '';
}

export function disable() {
  delete data.settings.badge;
  save();
  update(); // clears it
}

export function start() {
  const prev = hooks.saved; // sync.js set this one: keep it
  hooks.saved = () => { try { prev?.(); } finally { update(); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) update(); });
  addEventListener('pagehide', update);
}
