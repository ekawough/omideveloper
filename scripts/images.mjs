// Draws the share images and app icons into public/. Run `npm run images` after adding a page.
// Needs Playwright with Chromium on your machine. The site build itself does not.
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { apps } from '../content/apps.mjs';
import { mark } from '../src/icons.mjs';
import { loadPosts } from './posts.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const font = (await readFile('public/fonts/instrument.woff2')).toString('base64');
const posts = await loadPosts();
const pendant = (await readFile('public/img/pendant.webp')).toString('base64');
const cards = [
  ['home', 'Spoken becomes written'], ['apps', 'Free apps for Omi'], ['reviews', 'Omi reviews'], ['blog', 'Omi guides'],
  ...apps.map((a) => [`app-${a.slug}`, `${a.name} for Omi`]), ...posts.map((p) => [p.slug, p.title]),
];
await mkdir('public/og', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, title] of cards) {
  const size = title.length > 52 ? 66 : title.length > 34 ? 80 : 96;
  await page.setContent(`<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${font});font-weight:400 700}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:radial-gradient(620px 560px at 900px 300px,#f1f3f4 0,#c6cbd2 50%,#959da8 100%);font-family:F;color:#15171c;padding:70px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden}h1{font-size:${size}px;font-weight:500;line-height:1.02;letter-spacing:-.045em;max-width:620px;text-wrap:balance}img{position:absolute;height:960px;right:-190px;top:-250px}footer{font-size:32px;font-weight:600;letter-spacing:-.02em}</style><img src="data:image/webp;base64,${pendant}"><h1>${title}</h1><footer>omideveloper.com</footer>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${name}.png` });
}
for (const [name, px] of [['apple-touch-icon', 180], ['icon-512', 512]]) {
  await page.setViewportSize({ width: px, height: px });
  await page.setContent(`<style>*{margin:0}svg{display:block;background:#17181b}</style>${mark(px)}`);
  await page.screenshot({ path: `public/${name}.png` });
}
await browser.close();
console.log(`Drew ${cards.length} share images`);
