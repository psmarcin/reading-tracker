import { ok, open, W, D, until } from './helpers.js';

// Handler keys are unique: app.js merges each screen module's actions, submits, changes and inputs (keyed by data-act) with
// Object.assign, so a key defined twice would silently replace the first. The screen list is read from app.js itself, so it
// follows renames; the modules are imported by a module script in the app page, so they are the same instances the app uses.
export default async function () {
  await open('#/');
  const src = await (await fetch('../js/app.js')).text();
  const path = Object.fromEntries([...src.matchAll(/^import \* as (\w+) from '\.\/([\w-]+\.js)';/gm)].map((m) => [m[1], m[2]]));
  const merged = (src.match(/const merge = [^\n]*?\[([^\]]+)\]/)?.[1] ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const own = [...(src.match(/const click = \{([\s\S]*?)\n\};/)?.[1] ?? '').matchAll(/^ {2}'?([a-z][a-z-]*)'?\(/gm)].map((m) => m[1]);
  ok('handlers: app.js names its screen modules and its own click keys', merged.length > 5 && merged.every((n) => path[n]) && ['undo', 'reload'].every((k) => own.includes(k)), merged.join() + ' | ' + own.join());
  const seen = { actions: Object.fromEntries(own.map((k) => [k, 'app.js'])), submits: {}, changes: {}, inputs: {} }, clashes = [];
  const s = D().createElement('script');
  s.type = 'module';
  s.textContent = 'const m = {};\n' + merged.map((n) => `m['${path[n]}'] = await import('./js/${path[n]}');`).join('\n') + '\nwindow.handlerModules = m;';
  D().body.append(s);
  ok('handlers: the screen modules load in the app page', await until(() => W().handlerModules));
  for (const n of merged) {
    const mod = W().handlerModules?.[path[n]] ?? {};
    for (const kind of Object.keys(seen))
      for (const key of Object.keys(mod[kind] || {})) {
        if (seen[kind][key]) clashes.push(`${kind} '${key}' in ${seen[kind][key]} and ${path[n]}`);
        else seen[kind][key] = path[n];
      }
  }
  ok('handlers: no data-act key is defined twice', !clashes.length, clashes.join('; '));
}
