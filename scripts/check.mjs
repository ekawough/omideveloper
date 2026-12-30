// Fails if a page has a broken link, missing SEO tags, a wrong buy link, or a claim we can't make.
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { affiliate, site, comingSoon } from '../site.config.mjs';

const files = (await readdir('dist', { recursive: true })).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.html') && !/^(sales-signal|connect)/.test(f));
const problems = [];
const titles = new Map(); const descriptions = new Map();
const ids = {};
for (const f of files) ids[f] = new Set([...(await readFile(`dist/${f}`, 'utf8')).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const fileFor = (path) => (path === '/' ? 'index.html' : ['', '.html', '/index.html'].map((e) => path.slice(1) + e).find((p) => /\.\w+$/.test(p) && existsSync(`dist/${p}`)));

for (const f of files) {
  const html = await readFile(`dist/${f}`, 'utf8');
  const bad = (why) => problems.push(`${f}: ${why}`);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? '';
  const description = html.match(/name="description" content="(.*?)"/)?.[1] ?? '';
  const indexed = !html.includes('content="noindex"');
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) bad('needs exactly one h1');
  if (title.length < 10 || title.length > 65) bad(`title is ${title.length} characters`);
  if (indexed && (description.length < 70 || description.length > 165)) bad(`description is ${description.length} characters`);
  if (titles.has(title)) bad(`same title as ${titles.get(title)}`); titles.set(title, f);
  if (descriptions.has(description)) bad(`same description as ${descriptions.get(description)}`); descriptions.set(description, f);
  if (indexed) {
    const canonical = html.match(/rel="canonical" href="(.*?)"/)?.[1];
    const want = site.origin + (f === 'index.html' ? '/' : `/${f.replace('.html', '')}`);
    if (canonical !== want) bad(`canonical is ${canonical}`);
  }
  const image = html.match(/og:image" content="(.*?)"/)?.[1].replace(site.origin, '');
  if (!comingSoon && !existsSync(`dist${image}`)) bad(`no share image ${image}. Run npm run images`);
  for (const [, block] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(block); } catch { bad('structured data is not valid JSON'); } }
  const seen = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  if (new Set(seen).size !== seen.length) bad('repeats an id');
  for (const [, raw] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const link = raw.replaceAll('&amp;', '&');
    if (link.startsWith('#')) { if (!ids[f].has(link.slice(1))) bad(`no section ${link}`); continue; }
    if (link.startsWith('/')) {
      const [path, hash] = link.split('#');
      const target = fileFor(path);
      if (!target) bad(`broken link ${link}`);
      else if (hash && !ids[target]?.has(hash)) bad(`no section ${link}`);
    } else if (link.startsWith('mailto:')) { if (link !== `mailto:${site.email}`) bad(`wrong email link ${link}`); } else if (!link.startsWith('https://')) bad(`link is not https: ${link}`);
  }
  for (const [tag, link] of html.matchAll(/<a [^>]*href="([^"]+)"[^>]*data-spot[^>]*>/g)) {
    const u = new URL(link.replaceAll('&amp;', '&'));
    if (u.searchParams.get('ref') !== affiliate.ref || !link.startsWith(affiliate.base)) bad(`wrong buy link ${link}`);
    if (!tag.includes('rel="sponsored')) bad('buy link is not marked sponsored');
    if (!html.slice(html.indexOf(tag), html.indexOf('</a>', html.indexOf(tag))).includes('>Ad<')) bad('buy link has no Ad label');
  }
  if (/ETHANJOHNKAWOUG|live on (the )?(omi )?marketplace|\d+% off|—/i.test(html)) bad('has text we agreed not to publish');
}
// The apps and their Omi listings link to these, so they must always be in the build
for (const a of ['showing-notes', 'sales-signal', 'field-report', 'deposition-digest', 'tesla-connect']) for (const p of a === 'tesla-connect' ? ['privacy'] : ['connect', 'privacy']) if (!fileFor(`/${p}/${a}`)) problems.push(`missing /${p}/${a}`);
const map = await readFile('dist/sitemap.xml', 'utf8');
for (const [, u] of map.matchAll(/<loc>(.*?)<\/loc>/g)) if (!fileFor(u.replace(site.origin, '') || '/')) problems.push(`sitemap: ${u} does not exist`);
for (const line of (await readFile('dist/_redirects', 'utf8')).trim().split('\n')) if (!fileFor(line.split(' ')[1])) problems.push(`redirect goes nowhere: ${line}`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Checked ${files.length} pages. No problems.`);
