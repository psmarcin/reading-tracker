// Regenerates the app icon PNGs and the iOS launch images from icons/icon.svg: node test/make-splash.mjs
// Icons: apple-touch-icon (180), icon-192, icon-512 in icons/. Launch images: one portrait PNG per iPhone size and look (page colour plus the app icon at 22% of the width) in icons/splash/.
// Rendered in Playwright WebKit (cd test && npm install); shrunk with pngquant when it is installed.
import { mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { webkit } from 'playwright';

const root = new URL('..', import.meta.url).pathname;
const out = root + 'icons/splash/';
// [css width, css height, pixel ratio]; index.html carries one link per entry and look
export const SIZES = [[375, 667, 2], [375, 812, 3], [414, 896, 2], [414, 896, 3], [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [440, 956, 3], [420, 912, 3]];
const pal = (n) => readFileSync(root + 'style.css', 'utf8').match(new RegExp('--' + n + ': (#[0-9a-f]{6})'))[1];
const BG = { light: pal('white'), dark: pal('navy-950') }; // the palette entries --bg uses
const icon = 'data:image/svg+xml;base64,' + readFileSync(root + 'icons/icon.svg').toString('base64');

mkdirSync(out, { recursive: true });
const browser = await webkit.launch();
let pngquant = true;
for (const [name, size] of [['apple-touch-icon', 180], ['icon-192', 192], ['icon-512', 512]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(`<body style="margin:0"><img src="${icon}" width="${size}" height="${size}" style="display:block"></body>`);
  await page.screenshot({ path: `${root}icons/${name}.png` });
  await page.close();
}
for (const [w, h, r] of SIZES) {
  for (const look of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width: w * r, height: h * r }, deviceScaleFactor: 1 });
    const size = Math.round(w * r * 0.22);
    await page.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:${BG[look]}"><img src="${icon}" width="${size}" height="${size}" style="border-radius:22.4%"></body>`);
    const file = `${out}${w * r}x${h * r}-${look}.png`;
    await page.screenshot({ path: file });
    await page.close();
    if (pngquant) {
      try { execFileSync('pngquant', ['--force', '--skip-if-larger', '--quality=80-100', '--output', file, file], { stdio: 'ignore' }); } catch (e) { if (e.code === 'ENOENT') { pngquant = false; console.log('pngquant not found: PNGs not shrunk'); } else if (e.status !== 99) throw e; }
    }
  }
}
await browser.close();
console.log('wrote', SIZES.length * 2, 'images to icons/splash/');
