import { site, omi, omiLink } from '../site.config.mjs';
import { mark, pendant } from './icons.mjs';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const longDate = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const url = (path) => site.origin + (path === '/' ? '/' : path);
const ld = (data) => `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`;

const orgId = `${site.origin}/#org`;
const personId = `${site.origin}/#ethan`;
const org = { '@type': 'Organization', '@id': orgId, name: site.name, url: `${site.origin}/`, logo: `${site.origin}/icon-512.png`, description: site.description, founder: { '@id': personId }, sameAs: [site.instagram, site.github] };
const person = { '@type': 'Person', '@id': personId, name: site.author, url: `${site.origin}/`, jobTitle: 'Omi app developer', sameAs: [site.github, site.instagram] };
const crumbs = (list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(path) })) });
const faqLd = (faq) => ({ '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });

export const buy = (page, spot, label = 'Buy Omi', cls = 'btn') =>
  `<a class="${cls}" href="${esc(omiLink(page, spot))}" rel="sponsored noopener" data-spot="${spot}">${label}</a>`;

function layout({ path, title, description, body, image = 'home', type = 'website', graph = [], noindex = false, published, modified, markdown, page, script = '' }) {
  const img = `${site.origin}/og/${image}.png`;
  const on = (p) => (path === p || path.startsWith(`${p}/`) ? ' aria-current="page"' : '');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url(path)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">`}
<meta property="og:site_name" content="${site.name}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url(path)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${published ? `<meta property="article:published_time" content="${published}">\n<meta property="article:modified_time" content="${modified}">\n` : ''}<meta name="theme-color" content="#00E5A0">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="${site.name}" href="/feed.xml">
${markdown ? `<link rel="alternate" type="text/markdown" href="${markdown}">\n` : ''}<link rel="preload" href="/fonts/familjen-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
<script src="/site.js" defer></script>
${graph.length ? ld({ '@context': 'https://schema.org', '@graph': graph }) : ''}
</head>
<body data-page="${page}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap bar">
<a class="logo" href="/">${mark(34)}<span>Omi Developer</span></a>
<nav aria-label="Main"><a href="/apps"${on('/apps')}>Apps</a><a href="/reviews"${on('/reviews')}>Reviews</a><a href="/blog"${on('/blog')}>Blog</a>${buy(page, 'header', 'Buy Omi', 'btn small')}</nav>
</div></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap footgrid">
<div><a class="logo" href="/">${mark(34)}<span>Omi Developer</span></a>
<p>An independent site by ${site.author}. Not run by Omi, and not an official Omi channel.</p>
<p>Links that say Buy Omi are paid links. If you buy through one, we earn a commission. It doesn’t change your price.</p></div>
<nav aria-label="Apps"><h2>Apps</h2><a href="/apps/showing-notes">Showing Notes</a><a href="/apps/sales-signal">Sales Signal</a><a href="/apps/field-report">Field Report</a><a href="/apps/deposition-digest">Deposition Digest</a></nav>
<nav aria-label="Read"><h2>Read</h2><a href="/blog/omi-ai-necklace-review-2026">Omi review</a><a href="/blog/omi-cost">What Omi costs</a><a href="/blog/make-an-omi-app">Make an Omi app</a><a href="/feed.xml">RSS feed</a></nav>
<nav aria-label="More"><h2>More</h2><a href="${site.instagram}" rel="noopener">Instagram</a><a href="${site.github}" rel="noopener">GitHub</a><a href="/privacy">Privacy</a></nav>
</div></footer>
${script}
</body>
</html>
`;
}

const rows = (got) => `<dl class="note">${got.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
const quotes = (said) => `<ul class="said">${said.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`;
const faqHtml = (faq) => `<div class="faq">${faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>`;
const copyBtn = (slug, cls = 'btn ghost') => `<button class="${cls}" type="button" data-copy="p-${slug}">Copy the prompt</button>`;
const promptSource = (a) => `<textarea id="p-${a.slug}" hidden readonly>${esc(a.prompt)}</textarea>`;

const buyBand = (page) => `<section class="band gold"><div class="wrap split">
<div><h2>Get an Omi</h2><p class="big">${omi.sale} on sale, ${omi.list} list. The free plan is included.</p>
<p>That’s the price we saw on ${omi.checkedText}. Another page on Omi’s site, omi.me/pages/product, showed ${omi.low} that day, so compare before you pay.</p></div>
<div class="buyside">${buy(page, 'buy-band', 'Buy Omi', 'btn wide')}<p class="fine">Paid link. We earn a commission. It doesn’t change your price.</p><p class="fine"><a href="/blog/omi-cost">See what the first year costs</a></p></div>
</div></section>`;

const signup = `<section class="band pale"><div class="wrap split">
<div><h2>Hear about new apps</h2><p>We’ll email you when we publish a new app or guide. Nothing else, and every email has an unsubscribe link.</p></div>
<form class="signup" action="/api/subscribe" method="post" novalidate>
<label for="email">Email address</label>
<div class="field"><input id="email" name="email" type="email" autocomplete="email" required><button class="btn" type="submit">Sign up</button></div>
<div class="trap" aria-hidden="true"><label>Leave this empty<input name="company" tabindex="-1" autocomplete="off"></label></div>
<p class="fine" role="status" data-result>We only store your email address. <a href="/privacy">Privacy</a></p>
</form></div></section>`;

const appCard = (a) => `<li class="app ${a.tone}"><p class="who">${esc(a.who)}</p><h3><a href="/apps/${a.slug}">${esc(a.name)}</a></h3><p>${esc(a.line)}</p>
<div class="acts">${a.status === 'prompt' ? `${copyBtn(a.slug)}${promptSource(a)}<a href="/apps/${a.slug}">See how it works</a>` : `<a href="/apps/${a.slug}">See the status</a>`}</div></li>`;

const postRow = (p) => `<li><a href="/blog/${p.slug}"><span class="kind">${p.kind}</span><span class="t">${esc(p.title)}</span><span class="d">${esc(p.description)}</span></a></li>`;

const homeFaq = [
  { q: 'What is Omi?', a: 'Omi is a small wearable that listens to your conversations and turns them into transcripts, summaries and to-dos in an app on your phone. It can also run apps on what was said.' },
  { q: 'Do I need the pendant to use these apps?', a: 'No. The Omi app is free and can record with your phone. You can copy a prompt into it today and buy a pendant later, or never.' },
  { q: 'Are the apps free?', a: 'Yes. Each one is a prompt you copy into the Omi app. There is nothing to pay us and no account to make here.' },
  { q: 'Is this the official Omi site?', a: 'No. Omi Developer is an independent site. We earn a commission if you buy an Omi through our links. The official site is omi.me.' },
  { q: 'Is it legal to record people with Omi?', a: 'It depends on where you are. Some states require everyone in a private conversation to agree. Tell people you are recording, and check the rules where you work.' },
];

export function home({ apps, posts }) {
  const live = apps.filter((a) => a.status === 'prompt');
  const labels = { 'showing-notes': 'House showing', 'sales-signal': 'Sales call', 'field-report': 'Service job', 'deposition-digest': 'Deposition' };
  const by = (slug) => posts.find((p) => p.slug === slug);
  const body = `<section class="hero"><div class="wrap herogrid">
<div class="pitch"><h1>Talk all day. Let Omi write it up.</h1>
<p class="lead">Omi is a pendant that remembers your conversations. We make free apps that turn them into notes you can use at work.</p>
<div class="acts"><a class="btn" href="/apps">Get the free apps</a>${buy('home', 'hero', 'Buy Omi', 'btn ghost')}</div>
<p class="fine">Buy Omi is a paid link. The apps also work with just your phone.</p></div>
<div class="demo">${pendant}
<div class="tabs" role="tablist" aria-label="Example conversations">${live.map((a, i) => `<button role="tab" type="button" id="t-${a.slug}" aria-controls="d-${a.slug}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${labels[a.slug]}</button>`).join('')}</div>
${live.map((a, i) => `<div class="sheet" role="tabpanel" id="d-${a.slug}" aria-labelledby="t-${a.slug}"${i ? ' hidden' : ''}><div class="heard"><h2>You say</h2>${quotes(a.said)}</div><div class="wrote"><h2>${esc(a.name)} writes</h2>${rows(a.got)}</div></div>`).join('\n')}
<p class="fine">Made-up examples, to show the format.</p></div>
</div></section>

<section class="wrap block" id="apps"><div class="head"><h2>Pick the one for your job</h2><p>Each app is a prompt. Copy it, paste it into the Omi app, and it runs after every conversation. No code and no charge.</p></div>
<ul class="apps">${live.map(appCard).join('\n')}</ul>
<p class="after"><a href="/blog/make-an-omi-app">Make your own in ten minutes</a></p></section>

<section class="band night" id="reviews"><div class="wrap"><div class="head"><h2>Before you buy one</h2><p>We earn money when you buy an Omi. We’ll still tell you when to skip it.</p></div>
<ul class="verdicts">
<li><h3><a href="/blog/omi-ai-necklace-review-2026">Omi review</a></h3><p>Buy it if you talk to people in person all day. Skip it if most of your talking is on the phone.</p></li>
<li><h3><a href="/blog/omi-vs-bee">Omi vs Bee</a></h3><p>Bee is cheaper and lasts longer on a charge. Omi lets you decide what your notes look like.</p></li>
<li><h3><a href="/blog/omi-with-plaud">Omi vs Plaud</a></h3><p>Own a Plaud already? Try it with the free Omi app before you spend anything.</p></li>
<li><h3><a href="/blog/omi-vs-limitless">Leaving Limitless</a></h3><p>You can’t buy a new Limitless Pendant. Yours may still work with Omi’s app.</p></li>
</ul><p class="after"><a href="/reviews">Read all the reviews</a></p></div></section>

${buyBand('home')}

<section class="wrap block"><div class="head"><h2>From the blog</h2></div>
<ul class="posts">${['make-an-omi-app', 'omi-webhook-tutorial', 'omi-cost'].map((s) => postRow(by(s))).join('')}</ul>
<p class="after"><a href="/blog">See every post</a></p></section>

<section class="wrap block narrow"><h2>Questions</h2>${faqHtml(homeFaq)}</section>
${signup}`;
  return layout({ path: '/', page: 'home', title: 'Omi Developer: Free Omi Apps, Reviews and Guides', description: site.description, body,
    graph: [org, person, { '@type': 'WebSite', '@id': `${site.origin}/#site`, url: `${site.origin}/`, name: site.name, publisher: { '@id': orgId }, inLanguage: 'en-US' }, faqLd(homeFaq)] });
}

export function appsIndex({ apps }) {
  const live = apps.filter((a) => a.status === 'prompt');
  const off = apps.filter((a) => a.status !== 'prompt');
  const body = `<section class="pagehead"><div class="wrap"><h1>Free apps for Omi</h1><p class="lead">Every app here is a prompt you can read before you use it. Copy one, paste it into the Omi app, and keep it private to you.</p></div></section>
<section class="wrap block"><ul class="apps">${live.map(appCard).join('\n')}</ul></section>
<section class="band pale"><div class="wrap split"><div><h2>How to add one</h2></div>${installSteps}</div></section>
<section class="wrap block"><div class="head"><h2>Not working right now</h2></div><ul class="apps one">${off.map(appCard).join('')}</ul></section>
${buyBand('apps')}`;
  return layout({ path: '/apps', page: 'apps', image: 'apps', title: 'Free Omi Apps for Work: Prompts You Can Copy', description: 'Free Omi apps for real estate agents, sales reps, service techs and attorneys. Copy the prompt into the Omi app. No code, no account.', body,
    graph: [org, person, crumbs([['Home', '/'], ['Apps', '/apps']]), { '@type': 'ItemList', name: 'Free apps for Omi', itemListElement: live.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.name, url: url(`/apps/${a.slug}`) })) }] });
}

const installSteps = `<ol class="steps"><li>Copy the prompt.</li><li>In the Omi app, open Explore, then Create an App. Set it to private.</li><li>Paste the prompt in as a memory prompt, then install the app.</li><li>Have a conversation. The notes show up when it ends.</li></ol>`;

export function appPage(a, { apps }) {
  const path = `/apps/${a.slug}`;
  const graph = [org, person, crumbs([['Home', '/'], ['Apps', '/apps'], [a.name, path]])];
  const others = apps.filter((x) => x.slug !== a.slug && x.status === 'prompt').slice(0, 2);
  if (a.status === 'prompt') {
    graph.push({ '@type': 'SoftwareApplication', name: a.name, url: url(path), description: a.intro, applicationCategory: 'BusinessApplication', operatingSystem: 'iOS, Android (inside the Omi app)', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, author: { '@id': personId } });
    const body = `<section class="pagehead ${a.tone}"><div class="wrap"><p class="who">For ${esc(a.who)}</p><h1>${esc(a.name)}</h1><p class="lead">${esc(a.intro)}</p><div class="acts">${copyBtn(a.slug, 'btn')}<a href="#prompt">Read it first</a></div></div></section>
<section class="wrap block"><div class="head"><h2>What it does with a conversation</h2><p>A made-up example, to show the format.</p></div>
<div class="sheet flat"><div class="heard"><h3>You say</h3>${quotes(a.said)}</div><div class="wrote"><h3>${esc(a.name)} writes</h3>${rows(a.got)}</div></div></section>
<section class="band pale" id="prompt"><div class="wrap split tall"><div><h2>The prompt</h2><p>This is the whole app. Change the sections to match how you work.</p>${installSteps}</div>
<div class="promptbox"><pre tabindex="0"><code>${esc(a.prompt)}</code></pre>${copyBtn(a.slug, 'btn')}${promptSource(a)}</div></div></section>
<section class="wrap block"><h2>Get better notes</h2><ul class="tips">${a.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p>Tell people when you’re recording. Some states require everyone in the conversation to agree.</p></section>
${buyBand(`app-${a.slug}`)}
<section class="wrap block"><h2>Other apps</h2><ul class="apps">${others.map(appCard).join('')}</ul></section>`;
    return layout({ path, page: `app-${a.slug}`, image: `app-${a.slug}`, title: `${a.name}: Free Omi App for ${a.short}`, description: a.meta, body, graph });
  }
  const body = `<section class="pagehead ${a.tone}"><div class="wrap"><p class="who">For ${esc(a.who)}</p><h1>${esc(a.name)}</h1><p class="lead">${esc(a.intro)}</p><div class="acts"><a class="btn" href="${a.repo}" rel="noopener">See the code</a></div></div></section>
<section class="wrap block"><h2>What it’s built to do</h2><ul class="tips">${a.commands.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></section>
<section class="wrap block"><h2>Other apps</h2><ul class="apps">${others.map(appCard).join('')}</ul></section>`;
  return layout({ path, page: `app-${a.slug}`, image: `app-${a.slug}`, title: `${a.name}: Voice Control for Tesla With Omi`, description: a.meta, body, graph });
}

export function reviews({ posts }) {
  const list = posts.filter((p) => p.kind !== 'Tutorial');
  const body = `<section class="pagehead"><div class="wrap"><h1>Omi reviews and comparisons</h1><p class="lead">What each one is good at, what it costs, and who should buy something else. We build for Omi and earn a commission on it, so weigh our opinion with that in mind.</p></div></section>
<section class="wrap block"><h2>The short version</h2><div class="tablewrap" tabindex="0" role="region" aria-label="Which one to get"><table><thead><tr><th>If you</th><th>Get</th><th>Why</th></tr></thead><tbody>
<tr><td>Aren’t sure you’d use one</td><td>The free Omi app</td><td>It records with the phone you have</td></tr>
<tr><td>Meet people in person and want notes your way</td><td><a href="/blog/omi-ai-necklace-review-2026">Omi</a></td><td>You write the instructions</td></tr>
<tr><td>Want the lowest price or the longest battery</td><td><a href="/blog/omi-vs-bee">Bee</a></td><td>$84.99, and a 3-week battery per Bee</td></tr>
<tr><td>Want to press record yourself</td><td><a href="/blog/omi-with-plaud">Plaud</a></td><td>Nothing gets captured by accident</td></tr>
<tr><td>Own a Limitless Pendant</td><td><a href="/blog/omi-vs-limitless">Keep it for now</a></td><td>Try it with Omi’s app first</td></tr>
</tbody></table></div><p class="fine">Prices checked ${omi.checkedText}.</p></section>
<section class="wrap block"><h2>Read the full ones</h2><ul class="posts">${list.map(postRow).join('')}</ul></section>
${buyBand('reviews')}`;
  return layout({ path: '/reviews', page: 'reviews', image: 'reviews', title: 'Omi AI Reviews and Comparisons (2026)', description: 'Omi compared with Bee, Plaud and Limitless on price, battery and what you can do with your notes. Includes who should not buy an Omi.', body,
    graph: [org, person, crumbs([['Home', '/'], ['Reviews', '/reviews']])] });
}

export function blog({ posts }) {
  const body = `<section class="pagehead"><div class="wrap"><h1>Blog</h1><p class="lead">Tutorials, prices and comparisons for Omi and the other wearables that listen.</p></div></section>
<section class="wrap block"><ul class="posts">${posts.map(postRow).join('')}</ul></section>${signup}`;
  return layout({ path: '/blog', page: 'blog', image: 'blog', title: 'Omi Blog: Tutorials, Prices and Comparisons', description: 'How to make an Omi app, what Omi costs, and how it compares with Bee, Plaud and Limitless. Each post lists its sources and the date we checked.', body,
    graph: [org, person, crumbs([['Home', '/'], ['Blog', '/blog']]), { '@type': 'Blog', url: url('/blog'), name: `${site.name} blog`, publisher: { '@id': orgId }, blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: url(`/blog/${p.slug}`), datePublished: p.date, dateModified: p.updated })) }] });
}

export function post(p, { posts }) {
  const path = `/blog/${p.slug}`;
  const related = posts.filter((x) => x.slug !== p.slug).sort((a, b) => (b.kind === p.kind) - (a.kind === p.kind)).slice(0, 3);
  const body = `<article><header class="pagehead"><div class="wrap"><h1>${esc(p.title)}</h1>
<p class="by">By ${site.author}. Updated <time datetime="${p.updated}">${longDate(p.updated)}</time>.</p></div></header>
<div class="wrap reading"><aside class="toc"><nav aria-label="On this page"><h2>On this page</h2><ul>${p.toc.map((h) => `<li><a href="#${h.id}">${h.html}</a></li>`).join('')}</ul></nav></aside>
<div class="prose"><div class="answer"><h2>The short answer</h2><p>${esc(p.answer)}</p></div>
<p class="fine">Buy Omi links on this page are paid links. We earn a commission. It doesn’t change your price.</p>
${p.html}
<h2 id="questions">Questions</h2>${faqHtml(p.faq)}
<h2 id="sources">Sources</h2><p>Checked ${longDate(p.updated)}.</p><ul class="sources">${p.sources.map(([l, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(l)}</a></li>`).join('')}</ul></div></div></article>
${buyBand(`post-${p.slug}`)}
<section class="wrap block"><h2>Read next</h2><ul class="posts">${related.map(postRow).join('')}</ul></section>${signup}`;
  return layout({ path, page: `post-${p.slug}`, image: p.slug, type: 'article', title: p.seoTitle, description: p.description, published: p.date, modified: p.updated, markdown: `${path}.md`, body,
    graph: [org, person, crumbs([['Home', '/'], ['Blog', '/blog'], [p.title, path]]),
      { '@type': p.kind === 'Tutorial' ? 'TechArticle' : 'Article', headline: p.title, description: p.description, abstract: p.answer, image: `${site.origin}/og/${p.slug}.png`, datePublished: p.date, dateModified: p.updated, author: { '@id': personId }, publisher: { '@id': orgId }, mainEntityOfPage: url(path), citation: p.sources.map(([, u]) => u), inLanguage: 'en-US' },
      faqLd(p.faq)] });
}

export function privacy() {
  const body = `<section class="pagehead"><div class="wrap"><h1>Privacy</h1><p class="lead">What this site keeps, in plain words.</p></div></section>
<div class="wrap block prose">
<h2>Email sign-up</h2><p>If you sign up, we store your email address and the date. We use it to tell you about new apps and guides. We don’t sell it or share it with advertisers.</p>
<h2>Buy links</h2><p>When someone taps a Buy Omi link, we add one to a count for that page and day. We don’t store who tapped it. Omi’s site then uses its own cookies to credit us for a sale, under Omi’s privacy policy.</p>
<h2>Cookies and tracking</h2><p>This site sets no cookies and runs no ad trackers.</p>
<h2>Hosting</h2><p>Our host processes your IP address to deliver pages and block abuse.</p>
<h2>The prompts</h2><p>You run our prompts inside your own Omi account. We never receive your recordings, transcripts or notes from them.</p>
<h2>Tesla Connect</h2><p>If you linked a car, message us to have the link removed. You can also remove the app’s access in your Tesla account.</p>
<h2>Ask us</h2><p>To see or delete what we have about you, message <a href="${site.instagram}" rel="noopener">@omi.developer on Instagram</a>.</p>
<p class="fine">Updated December 24, 2026.</p></div>`;
  return layout({ path: '/privacy', page: 'privacy', title: 'Privacy | Omi Developer', description: 'What Omi Developer stores: your email if you sign up, and a daily count of buy link taps. No cookies and no ad trackers.', body, graph: [org, person] });
}

export function teslaCallback() {
  const body = `<section class="pagehead"><div class="wrap" data-tesla><h1>Tesla Connect</h1><p class="lead">See <a href="/apps/tesla-connect">the Tesla Connect page</a> for what it does and whether it’s running.</p></div></section>`;
  return layout({ path: '/tesla-connect', page: 'tesla-connect', noindex: true, title: 'Tesla Connect | Omi Developer', description: 'Link your Tesla to Omi.', body, script: '<script src="/tesla.js" defer></script>' });
}

export function notFound() {
  const body = `<section class="pagehead"><div class="wrap"><h1>That page isn’t here</h1><p class="lead">It may have moved when we rebuilt the site.</p><div class="acts"><a class="btn" href="/apps">See the apps</a><a href="/blog">Read the blog</a></div></div></section>`;
  return layout({ path: '/404', page: '404', noindex: true, title: 'Page not found | Omi Developer', description: 'This page does not exist.', body });
}
