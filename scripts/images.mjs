// Draws the share images and app icons into public/. Run `npm run images` after adding a page.
// Needs Playwright with Chromium on your machine. The site build itself does not.
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { apps } from '../content/apps.mjs';
import { mark, pendant } from '../src/icons.mjs';
import { loadPosts } from './posts.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const font = (await readFile('public/fonts/familjen-grotesk.woff2')).toString('base64');
const posts = await loadPosts();
const tone = { mint: '#00E5A0', gold: '#FBBF24', pale: '#E3FBF2', night: '#00E5A0' };
const kind = { Tutorial: 'gold', Guide: 'gold', Review: 'mint', Comparison: 'mint', Roundup: 'mint' };
const cards = [
  ['home', 'Talk all day. Let Omi write it up.', 'mint'], ['apps', 'Free apps for Omi', 'mint'], ['reviews', 'Omi reviews and comparisons', 'mint'], ['blog', 'Omi tutorials, prices and comparisons', 'gold'],
  ...apps.map((a) => [`app-${a.slug}`, `${a.name} for Omi`, a.tone]), ...posts.map((p) => [p.slug, p.title, kind[p.kind]]),
];
await mkdir('public/og', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, title, color] of cards) {
  const size = title.length > 52 ? 66 : title.length > 34 ? 80 : 96;
  await page.setContent(`<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${font});font-weight:400 700}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:${tone[color]};font-family:F;color:#050714;padding:72px;display:flex;flex-direction:column;justify-content:space-between;position:relative}h1{font-size:${size}px;line-height:1.02;letter-spacing:-.02em;max-width:760px;text-wrap:balance}.pendant{position:absolute;right:30px;top:0;width:330px}footer{display:flex;align-items:center;gap:18px;font-size:32px;font-weight:600}</style><h1>${title}</h1>${pendant}<footer>${mark(56)}omideveloper.com</footer>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${name}.png` });
}
for (const [name, px] of [['apple-touch-icon', 180], ['icon-512', 512]]) {
  await page.setViewportSize({ width: px, height: px });
  await page.setContent(`<style>*{margin:0}svg{display:block;background:#050714}</style>${mark(px)}`);
  await page.screenshot({ path: `public/${name}.png` });
}
await browser.close();
console.log(`Drew ${cards.length} share images`);
