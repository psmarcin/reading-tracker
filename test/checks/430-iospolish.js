import { ok, tick, D, W, $, open } from './helpers.js';

// --- ios-polish: top padding and status bar strip, tab bar edge, no phone links, Done key on number fields ---
export default async function () {
  await open('#/');
  const pad = parseFloat(W().getComputedStyle($('main')).paddingTop);
  ok('top padding: at least 2rem above the first screen content', pad >= 32, String(pad));
  const b = W().getComputedStyle(D().body, '::before');
  ok('top padding: a fixed strip under the status bar in the page colour, above content, not catching taps', b.position === 'fixed' && b.backgroundColor === W().getComputedStyle(D().body).backgroundColor && b.pointerEvents === 'none' && Number(b.zIndex) > 6, b.position + ' ' + b.backgroundColor + ' ' + b.zIndex);
  const nav = W().getComputedStyle($('nav'));
  ok('tab bar: a visible 1px outline in the line colour', nav.borderTopWidth === '1px' && nav.borderTopStyle === 'solid', nav.borderTopWidth + ' ' + nav.borderTopStyle);
  ok('tab bar: frosted background where blur is supported', !W().CSS.supports('backdrop-filter', 'blur(1px)') && !W().CSS.supports('-webkit-backdrop-filter', 'blur(1px)') || (nav.backdropFilter || nav.webkitBackdropFilter || '').includes('blur'), nav.backdropFilter || nav.webkitBackdropFilter);
  ok('ios: numbers are not turned into phone links', D().querySelector('meta[name="format-detection"]')?.content === 'telephone=no');
  await open('#/add'); await tick(100);
  ok('ios: number fields on Add book show Done on the keyboard', [...D().querySelectorAll('input[inputmode="numeric"]')].every((i) => i.getAttribute('enterkeyhint') === 'done'));
}
