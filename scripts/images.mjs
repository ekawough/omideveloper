// Draws the share images and app icons into public/. Run `npm run images` after adding a page.
// Needs Playwright with Chromium on your machine. The site build itself does not.
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { apps } from '../content/apps.mjs';
import { mark } from '../src/icons.mjs';
import { loadPosts } from './posts.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const font = (await readFile('public/fonts/funnel-display.woff2')).toString('base64');
const posts = await loadPosts();
const b64 = async (f, type) => `data:${type};base64,${(await readFile(f)).toString('base64')}`;
const scenes = {};
for (const a of apps) scenes[a.slug] = await b64(`public/clips/${a.slug}.jpg`, 'image/jpeg');
const box = await b64('public/img/box.webp', 'image/webp');
const behind = (name) => scenes[name.replace('app-', '')] ?? (/cost|vs|review/.test(name) ? box : /webhook|make/.test(name) ? scenes['field-report'] : /with/.test(name) ? scenes['sales-signal'] : scenes['showing-notes']);
const cards = [
  ['home', 'Say it out loud. Get it in writing.'], ['apps', 'Free apps for Omi'], ['reviews', 'Omi reviews'], ['blog', 'Omi guides'],
  ...apps.map((a) => [`app-${a.slug}`, `${a.name} for Omi`]), ...posts.map((p) => [p.slug, p.title]),
];
await mkdir('public/og', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, title] of cards) {
  const size = title.length > 52 ? 66 : title.length > 34 ? 80 : 96;
  await page.setContent(`<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${font});font-weight:300 800}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:linear-gradient(90deg,#140c08e6,#140c0833),url(${behind(name)}) 50%/cover;font-family:F;color:#fff;padding:70px;display:flex;flex-direction:column;justify-content:space-between}h1{font-size:${size}px;font-weight:600;line-height:1.02;letter-spacing:-.03em;max-width:860px;text-wrap:balance}footer{font-size:34px;font-weight:600;background:#ffdf5e;color:#1b1512;padding:.25em .5em;border-radius:.2em;align-self:start}</style><h1>${title}</h1><footer>omideveloper.com</footer>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${name}.jpg`, type: 'jpeg', quality: 84 });
}
for (const [name, px] of [['apple-touch-icon', 180], ['icon-512', 512]]) {
  await page.setViewportSize({ width: px, height: px });
  await page.setContent(`<style>*{margin:0}svg{display:block;background:#17181b}</style>${mark(px)}`);
  await page.screenshot({ path: `public/${name}.png` });
}
await browser.close();
console.log(`Drew ${cards.length} share images`);
