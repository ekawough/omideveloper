import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { site, omi, comingSoon } from '../site.config.mjs';
import { apps } from '../content/apps.mjs';
import { mark } from '../src/icons.mjs';
import { loadPosts } from './posts.mjs';
import * as t from '../src/templates.mjs';

const out = 'dist';
const put = async (path, text) => { await mkdir(dirname(join(out, path)), { recursive: true }); await writeFile(join(out, path), text); };

const posts = await loadPosts();
const data = { apps, posts };
await rm(out, { recursive: true, force: true });
await cp('public', out, { recursive: true });
if (comingSoon) for (const f of ['img', 'og', 'clips']) await rm(`${out}/${f}`, { recursive: true });
for (const f of comingSoon ? ['soon.css'] : ['site.css']) await cp(`src/${f}`, `${out}/${f}`);
if (!comingSoon) await put('site.js', await readFile('src/tesla-voice.js', 'utf8') + await readFile('src/site.js', 'utf8'));
await put('favicon.svg', comingSoon ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#111" d="M0 0h64v64H0z"/><path fill="#fff" d="M20 14h25v8H29v8h14v8H29v12z"/><path fill="#fff" d="M20 42h25v8H20z"/></svg>' : mark(64).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));

const pages = [
  ...(comingSoon ? [['/', t.soon(), '2026-12-30']] : [['/', t.home(data), omi.checked], ['/apps', t.appsIndex(data), omi.checked], ['/reviews', t.reviews(data), omi.checked], ['/blog', t.blog(data), omi.checked],
  ...apps.map((a) => [`/apps/${a.slug}`, t.appPage(a, data), omi.checked]),
  ...posts.map((p) => [`/blog/${p.slug}`, t.post(p, data), p.updated])]),
  ['/privacy', t.privacy(), '2026-12-30'], ['/privacy/tesla-connect', t.teslaPrivacy(), '2026-12-28'],
  ...apps.filter((a) => a.status === 'prompt').map((a) => [`/privacy/${a.slug}`, t.appPrivacy(a), '2026-12-30']),
];
for (const [path, html] of pages) await put(path === '/' ? 'index.html' : `${path}.html`, html);
await put('404.html', t.notFound());

// Plain Markdown copies, for AI assistants and anyone who prefers them
for (const p of comingSoon ? [] : posts) {
  await put(`blog/${p.slug}.md`, `# ${p.title}\n\nBy ${site.author}. Updated ${p.updated}. ${site.origin}/blog/${p.slug}\n\n**Short answer:** ${p.answer}\n\n${p.markdown}\n\n## Questions\n\n${p.faq.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}\n\n## Sources\n\n${p.sources.map(([l, u]) => `- [${l}](${u})`).join('\n')}\n`);
}
const list = (items) => items.join('\n');
if (!comingSoon) await put('llms.txt', `# ${site.name}

> ${site.description} Made by ${site.author}. Not an official Omi site. Its buy links are ads.

Omi price on ${omi.checkedText}: ${omi.low} to ${omi.sale} on sale, ${omi.list} list, with a free plan. Omi Pro: ${omi.proMonth} a month or ${omi.proYear} a year.

## Free Omi apps

${list(apps.filter((a) => a.status === 'prompt').map((a) => `- [${a.name}](${site.origin}/apps/${a.slug}): ${a.meta}`))}

## Tesla Connect

- [Tesla Connect](${site.origin}/apps/tesla-connect): ${apps.find((a) => a.slug === 'tesla-connect').meta}

## Guides and reviews

${list(posts.map((p) => `- [${p.title}](${site.origin}/blog/${p.slug}.md): ${p.answer}`))}
`);
await put('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site.origin}/sitemap.xml\n`);
await put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list(pages.map(([p, , d]) => `<url><loc>${site.origin}${p}</loc><lastmod>${d}</lastmod></url>`))}\n</urlset>\n`);
const x = t.esc;
if (!comingSoon) await put('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${site.name}</title><link>${site.origin}/</link><description>${x(site.description)}</description><atom:link href="${site.origin}/feed.xml" rel="self" type="application/rss+xml"/>\n${list(posts.map((p) => `<item><title>${x(p.title)}</title><link>${site.origin}/blog/${p.slug}</link><guid>${site.origin}/blog/${p.slug}</guid><pubDate>${new Date(`${p.date}T12:00:00Z`).toUTCString()}</pubDate><description>${x(p.description)}</description></item>`))}\n</channel></rss>\n`);

const oldRedirects = [
  ['/showing-notes', '/apps/showing-notes'], ['/plaud', '/blog/omi-with-plaud'], ['/plaud-guide', '/blog/omi-with-plaud'],
  ['/tesla-connect', '/apps/tesla-connect'], ['/subscriptions-guide', '/blog/omi-cost'], ['/guide', '/blog/make-an-omi-app'],
  ['/omi-ai-review-2026', '/blog/omi-ai-necklace-review-2026'], ['/omi-for-sales-reps', '/apps/sales-signal'], ['/omi-discount-code-2026', '/blog/omi-cost'],
  ['/blog/omi-vs-bee', '/blog/omi-ai-necklace-review-2026'], ['/blog/ai-pendant-under-100', '/blog/omi-cost'],
];
// Temporary while the site is being redone, so browsers and search engines keep the real addresses
const hidden = ['/apps', '/blog', '/reviews', '/feed.xml', '/llms.txt', ...oldRedirects.map(([a]) => a).filter((a) => !a.startsWith('/blog/'))];
const redirects = comingSoon ? [...hidden.map((a) => [a, '/']), ['/apps/*', '/'], ['/blog/*', '/']] : oldRedirects;
const code = comingSoon ? 302 : 301;
await put('_redirects', list(redirects.flatMap(([a, b]) => (a === '/showing-notes' || /[*.]/.test(a) ? [`${a} ${b} ${code}`] : [`${a} ${b} ${code}`, `${a}/ ${b} ${code}`]))) + '\n');
await put('_headers', `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'
/sales-signal*
  ! Content-Security-Policy
  X-Robots-Tag: noindex
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/connect/*
  ! Content-Security-Policy
  X-Robots-Tag: noindex
https://:project.:account.workers.dev/*
  X-Robots-Tag: noindex
`);
// Used only while Vercel still serves the domain. Delete vercel.json after the move.
await writeFile('vercel.json', JSON.stringify({
  buildCommand: 'npm run build', outputDirectory: out, cleanUrls: true, trailingSlash: false,
  redirects: redirects.map(([source, destination]) => ({ source: source.replace('*', ':path*'), destination, permanent: !comingSoon })),
  rewrites: [{ source: '/showing-notes/:path+', destination: 'https://connect.omideveloper.com/showing-notes/:path+' }],
}, null, 2) + '\n');
console.log(`Built ${pages.length + 1} pages`);
