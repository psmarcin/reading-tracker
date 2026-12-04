import { ok, tick, D, W, $, open, until, store, L, v2, today } from './helpers.js';

// --- launch-and-badge: startup images and the opt-in icon badge ---
export default async function () {
  localStorage.clear();
  await open('#/');
  const links = [...D().querySelectorAll('link[rel="apple-touch-startup-image"]')];
  ok('launch: 11 sizes in light and dark', links.length === 22, String(links.length));
  const bad = [];
  for (const l of links) {
    const href = l.getAttribute('href'), m = href.match(/^icons\/splash\/(\d+)x(\d+)-(light|dark)\.png$/);
    const q = l.media.match(/device-width: (\d+)px\) and \(device-height: (\d+)px\) and \(-webkit-device-pixel-ratio: (\d)\) and \(orientation: portrait\) and \(prefers-color-scheme: (light|dark)\)/);
    if (!m || !q || m[1] != q[1] * q[3] || m[2] != q[2] * q[3] || m[3] !== q[4]) { bad.push(href); continue; }
    const img = new (W().Image)(); img.src = '../' + href;
    try { await img.decode(); } catch { bad.push(href + ' missing'); continue; }
    if (img.naturalWidth != m[1] || img.naturalHeight != m[2]) bad.push(href + ' is ' + img.naturalWidth + 'x' + img.naturalHeight);
  }
  ok('launch: every link has a matching media query and an existing PNG of the size in its name', bad.length === 0, bad.join(', '));

  // badge toggle: hidden when unsupported
  const w = () => W(), nav = () => W().navigator;
  const unsupport = () => { for (const t of [nav(), w().Navigator.prototype]) { try { delete t.setAppBadge; delete t.clearAppBadge; } catch { /* not own */ } } };
  unsupport();
  await open('#/settings');
  unsupport();
  W().location.hash = '#/'; await tick(); W().location.hash = '#/settings'; await tick(100);
  ok('badge: no toggle without app badge support', !$('#f-badge'));

  // supported, permission granted
  const calls = [];
  const stub = (perm, start = 'default') => {
    nav().setAppBadge = (n) => { calls.push('set' + n); return Promise.resolve(); };
    nav().clearAppBadge = () => { calls.push('clear'); return Promise.resolve(); };
    w().Notification = { permission: start, requestPermission: async () => { w().Notification.permission = perm; return perm; } };
  };
  const hide = async (event) => {
    calls.length = 0;
    if (event === 'visibilitychange') { Object.defineProperty(D(), 'hidden', { value: true, configurable: true }); D().dispatchEvent(new Event('visibilitychange')); delete D().hidden; }
    else w().dispatchEvent(new Event('pagehide'));
    await tick();
    return calls.join(',');
  };
  localStorage.clear();
  await open('#/settings');
  stub('granted');
  W().location.hash = '#/'; await tick(); W().location.hash = '#/settings'; await tick(100);
  ok('badge: toggle shown when supported, off by default', !!$('#f-badge') && !$('#f-badge').checked);
  ok('badge: the line says it needs notification permission and sends none', /needs permission for notifications; the app sends none/i.test($('#app').textContent));
  $('#f-badge').click(); await until(() => store().settings.badge);
  ok('badge: granted turns it on and stores settings.badge', $('#f-badge').checked && store().settings.badge === true && L.validateBlob(store()) === null);
  ok('badge: goal unmet, page hidden sets the badge to 1', (await hide('visibilitychange')) === 'set1', calls.join(','));
  ok('badge: goal unmet, pagehide sets the badge to 1', (await hide('pagehide')) === 'set1', calls.join(','));
  // meet today's goal
  const d = v2([{ id: 'b', title: 'Badge book', author: 'Au', totalPages: 300, createdOn: L.addDays(today, -9) }], [{ bookId: 'b', date: today, page: 50 }]);
  d.settings.badge = true;
  localStorage.setItem('reading-tracker', JSON.stringify(d));
  await open('#/settings'); stub('granted', 'granted'); await tick();
  ok('badge: seeded blob with badge is valid and stays on', store().settings.badge === true && $('#f-badge')?.checked !== false);
  ok('badge: goal met, page hidden clears the badge', (await hide('visibilitychange')) === 'clear', calls.join(','));
  ok('badge: goal met, pagehide clears the badge', (await hide('pagehide')) === 'clear', calls.join(','));
  W().location.hash = '#/'; await tick(); W().location.hash = '#/settings'; await tick(100);
  calls.length = 0; $('#f-badge').click(); await until(() => store().settings.badge === undefined);
  ok('badge: turning it off removes the key and clears the badge', store().settings.badge === undefined && calls.includes('clear') && !calls.includes('set1'), calls.join(','));

  // denied
  localStorage.clear();
  await open('#/settings');
  stub('denied');
  W().location.hash = '#/'; await tick(); W().location.hash = '#/settings'; await tick(100);
  $('#f-badge').click(); await until(() => $('#badge-msg').textContent);
  ok('badge: denied keeps the toggle off, says why and stores nothing', !$('#f-badge').checked && /Not allowed/.test($('#badge-msg').textContent) && store()?.settings.badge === undefined);
  localStorage.clear();
}
