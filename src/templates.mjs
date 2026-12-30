import { readFileSync } from 'node:fs';
import { site, omi, omiLink, signups, verify, comingSoon } from '../site.config.mjs';

const teslaPolicy = readFileSync(new URL('../content/tesla-privacy.html', import.meta.url), 'utf8');
const appPolicy = (slug) => readFileSync(new URL(`../content/app-privacy/${slug}.html`, import.meta.url), 'utf8');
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
  `<a class="${cls}" href="${esc(omiLink(page, spot))}" rel="sponsored noopener" data-spot="${spot}">${label} <span class="ad">Ad</span></a>`;

function layout(o) { return comingSoon ? plain(o) : full(o); }

// Bare frame used while the site is being redone
const plain = ({ path, title, description, body, noindex, page }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url(path)}">`}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/soon.css">
</head>
<body data-page="${page}">
<main>
${body}
</main>
<footer><p>${page === 'soon' ? '' : '<a href="/">Omi Developer</a>. '}Independent. Not made or run by Omi. <a href="/privacy">Privacy</a></p></footer>
</body>
</html>
`;

export function soon() {
  const body = `<h1>Coming soon</h1>
<p>${site.author} builds apps for the Omi necklace. This site is being redone.</p>
<p>Already using one of the apps? It still works. For help, email <a href="mailto:${site.email}">${site.email}</a>.</p>`;
  return layout({ path: '/', page: 'soon', title: 'Omi Developer | Coming soon', description: `${site.author} builds independent apps for the Omi necklace. This site is being redone and will be back soon.`, body });
}

function full({ path, title, description, body, image = 'home', type = 'website', graph = [], noindex = false, published, modified, markdown, page }) {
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
${path === '/' && verify.google ? `<meta name="google-site-verification" content="${esc(verify.google)}">\n` : ''}${path === '/' && verify.bing ? `<meta name="msvalidate.01" content="${esc(verify.bing)}">\n` : ''}<meta property="og:site_name" content="${site.name}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url(path)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${published ? `<meta property="article:published_time" content="${published}">\n<meta property="article:modified_time" content="${modified}">\n` : ''}<meta name="theme-color" content="#b8bec6">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="${site.name}" href="/feed.xml">
${markdown ? `<link rel="alternate" type="text/markdown" href="${markdown}">\n` : ''}<link rel="preload" href="/fonts/instrument.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
<script src="/site.js" defer></script>
${graph.length ? ld({ '@context': 'https://schema.org', '@graph': graph }) : ''}
</head>
<body data-page="${page}"${page === 'home' ? '' : ' class="inner"'}>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap bar">
<a class="logo" href="/">Omi Developer</a>
<nav aria-label="Main"><a href="/apps"${on('/apps')}>Apps</a><a href="/blog"${on('/blog')}>Guides</a><a class="more" href="/reviews"${on('/reviews')}>Reviews</a>${buy(page, 'header', 'Buy Omi', 'btn small')}</nav>
</div></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap footgrid">
<div><a class="logo" href="/">Omi Developer</a>
<p>Made by ${site.author}. This isn’t an official Omi site.</p>
<p>Photos and product images: Based Hardware, MIT License.</p></div>
<nav aria-label="Apps"><h2>Apps</h2><a href="/apps/showing-notes">Showing Notes</a><a href="/apps/sales-signal">Sales Signal</a><a href="/apps/field-report">Field Report</a><a href="/apps/deposition-digest">Deposition Digest</a><a href="/apps/tesla-connect">Tesla Connect</a></nav>
<nav aria-label="Guides"><h2>Guides</h2><a href="/blog/omi-with-claude">Omi with Claude</a><a href="/blog/omi-with-chatgpt">Omi with ChatGPT</a><a href="/blog/make-an-omi-app">Make an Omi app</a><a href="/blog/omi-vs-plaud">Omi or Plaud</a><a href="/blog/ai-notes-for-real-estate-showings">Notes for real estate</a></nav>
<nav aria-label="More"><h2>More</h2><a href="/reviews">Reviews</a><a href="/blog/omi-cost">What Omi costs</a><a href="${site.instagram}" rel="noopener">Instagram</a><a href="${site.github}" rel="noopener">GitHub</a><a href="/privacy">Privacy</a><a href="/feed.xml">RSS feed</a></nav>
</div></footer>
</body>
</html>
`;
}

const rows = (got) => `<dl class="note">${got.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
const quotes = (said) => `<ul class="said">${said.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`;
const faqHtml = (faq) => `<div class="faq">${faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>`;
const copyBtn = (slug, cls = 'btn ghost') => `<button class="${cls}" type="button" data-copy="p-${slug}">Copy the prompt</button>`;
const promptSource = (a) => `<textarea id="p-${a.slug}" hidden readonly>${esc(a.prompt)}</textarea>`;

const buyBand = (page) => `<section class="buy" id="buy"><figure role="img" aria-label="Open Omi box with the pendant, cord, case and charger"></figure>
<div class="t"><h2>Omi is ${omi.low}</h2><p class="p">Regular price ${omi.list}. The free plan costs nothing, and buying doesn’t start a subscription.</p>${buy(page, 'buy-band')}
<p class="fine"><a href="/blog/omi-cost">See what the first year costs</a></p></div></section>`;

const signupForm = !signups ? `<p class="follow">We post new apps on Instagram. Follow <a href="${site.instagram}" rel="noopener">@omi.developer</a>.</p>` : `<form class="signup" action="/api/subscribe" method="post" novalidate>
<label for="email">Email address</label>
<div class="field"><input id="email" name="email" type="email" autocomplete="email" required><button class="btn" type="submit">Sign up</button></div>
<div class="trap" aria-hidden="true"><label>Leave this empty<input name="company" tabindex="-1" autocomplete="off"></label></div>
<p class="fine" role="status" data-result>New apps and guides only. <a href="/privacy">Privacy</a></p>
</form>`;
// Guides on one side, email sign-up on the other
const shelf = (title, list) => `<section class="shelf block" id="guides"><div class="wrap"><div><h2>${title}</h2><ul class="posts">${list.map(postRow).join('')}</ul><p class="after"><a href="/blog">See all the guides</a></p></div>
<div><h2>Hear about new apps</h2>${signupForm}</div></div></section>`;

const storeBtn = (a) => `<a class="btn" href="${esc(a.store)}" rel="noopener">Get it in the Omi app</a>`;
const inStore = (apps) => apps.some((a) => a.status === 'prompt' && a.store);
const appRow = (a) => `<li><h3><a href="/apps/${a.slug}">${esc(a.name)}</a></h3><p><b>${esc(a.who)}</b>${esc(a.line)}</p>
<div class="acts">${a.status === 'prompt' && !a.store ? `${copyBtn(a.slug)}${promptSource(a)}<a href="/apps/${a.slug}">See how it works</a>` : `${a.store ? storeBtn(a) : ''}<a class="btn ghost" href="/apps/${a.slug}">See how it works</a>`}</div></li>`;

const postRow = (p) => `<li><h3><a href="/blog/${p.slug}">${esc(p.title)}</a></h3><p>${esc(p.description)}</p></li>`;
const sheet = (a, tag, button = '') => `<div class="heard"><${tag}>${a.prompt ? 'What was said' : 'You say'}</${tag}><p class="dim">Example ${a.prompt ? 'conversation' : 'commands'}</p>${quotes(a.said)}</div><div class="wrote"><${tag}>${esc(a.name)}</${tag}><p class="dim">${a.prompt ? 'What the app writes' : 'What comes back'}</p>${rows(a.got)}${button}</div>`;
const pendant = '<img src="/img/pendant.webp" alt="" width="1383" height="1383">';

const homeFaq = (apps) => [
  { q: 'What is Omi?', a: 'Omi is a small wearable that listens to your conversations and turns them into transcripts, summaries and to-dos in an app on your phone. It can also run apps on what was said.' },
  { q: 'Do I need the pendant to use these apps?', a: 'No. The Omi app is free and can record with your phone. You can copy a prompt into it today and buy a pendant later, or never.' },
  { q: 'Are the apps free?', a: `The four work apps are. ${inStore(apps) ? 'Install them from the Omi app store, or copy the prompt and run it yourself. There is nothing to pay us.' : 'Each one is a prompt you copy into the Omi app. There is nothing to pay us and no account to make here.'}${apps.some((a) => a.slug === 'tesla-connect' && !a.store) ? ' Tesla Connect is still in testing.' : ''}` },
  { q: 'Is this the official Omi site?', a: 'No. Omi Developer is made by Ethan Kawough. The official site is omi.me.' },
  { q: 'Is it legal to record people with Omi?', a: 'It depends on where you are. Some states require everyone in a private conversation to agree. Tell people you are recording, and check the rules where you work.' },
];

export function home({ apps, posts }) {
  const live = apps.filter((a) => a.status === 'prompt');
  const tesla = apps.find((a) => a.slug === 'tesla-connect');
  const labels = { 'showing-notes': 'Real estate', 'sales-signal': 'Sales', 'field-report': 'Repair and service', 'deposition-digest': 'Legal' };
  const by = (slug) => posts.find((p) => p.slug === slug);
  const body = `<div class="hero"><img src="/img/pendant.webp" alt="Omi pendant in brushed metal on a black cord, with a blue light in the center" width="1383" height="1383" fetchpriority="high"><div class="wrap">
<h1><span>Spoken</span> <span>Written</span></h1>
<div class="pair"><p><small>You say</small>“${esc(live[0].said[1])}”</p><p><small>You get</small>Budget: up to $650,000 if the roof is newer</p></div>
<div class="call"><p>Omi is a wearable that records your conversations. Our free apps turn them into the notes your job needs.</p><div><div class="acts"><a class="btn" href="#apps">Get the free apps</a>${buy('home', 'hero', 'Buy Omi', 'btn ghost')}</div></div></div>
</div></div>

<section class="wrap block" id="apps"><div class="head"><h2>${inStore(apps) ? 'Pick your job, get the app' : 'Pick your job, copy the app'}</h2><p>${inStore(apps) ? 'Each app writes your notes after a conversation and can save them to your CRM.' : 'Each app is a prompt. Paste it into the Omi app and it runs after every conversation.'} It works with the pendant or just your phone.</p></div>
<div class="job"><div class="tabs" role="tablist" aria-label="Jobs">${live.map((a, i) => `<button role="tab" type="button" id="t-${a.slug}" aria-controls="d-${a.slug}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${labels[a.slug]}</button>`).join('')}</div>
<div>${live.map((a, i) => `<div class="sheet" role="tabpanel" id="d-${a.slug}" aria-labelledby="t-${a.slug}"${i ? ' hidden' : ''}>${sheet(a, 'h3', a.store ? storeBtn(a) : `${copyBtn(a.slug, 'btn')}${promptSource(a)}`)}</div>`).join('\n')}
<p class="after"><a href="/apps">See all the apps</a></p></div></div></section>

<section class="wrap block" id="tesla"><div class="head"><h2>Talk to your Tesla</h2><p>${esc(tesla.intro)}${tesla.store ? '' : ` ${esc(tesla.testing)}`}</p></div>
<div class="sheet car">${sheet(tesla, 'h3')}</div>
<p class="after"><a href="/apps/tesla-connect">See everything you can say</a></p></section>

<section class="wrap block why"><h2>Put it on and just talk</h2><ul>
<li><h3>It’s already on</h3><p>No button to press and nothing to remember. You wear it, you talk, and the notes are waiting.</p></li>
<li><h3>The notes come out your way</h3><p>Write what you want in plain words, or copy one of our free apps. No code.</p></li>
<li><h3>There’s a return window</h3><p>You have 30 days to ask Omi for a return. You pay the return shipping, and there’s a limited one-year warranty.</p></li></ul></section>

${buyBand('home')}

<section class="wrap block"><div class="head"><h2>Works with Claude and ChatGPT</h2><p>Connect Omi to either one. Then ask about anything you’ve said out loud.</p></div>
<div class="chat"><div><p class="q"><b>You</b>What did the buyer say about the roof?</p><p><b>Claude</b>They’d go to $650,000 if the roof is newer. You said you’d find out when it was done, and they want to come back Saturday.</p></div>
<div><p class="q"><b>You</b>What did I promise people today?</p><p><b>ChatGPT</b>Two things. Send Maria the quote by Friday, and call the inspector about the second unit.</p></div></div>
<p class="after">Examples. See how to connect <a href="/blog/omi-with-claude">Claude</a> or <a href="/blog/omi-with-chatgpt">ChatGPT</a>.</p></section>

<section class="wrap block plaud" id="plaud"><h2>Already have a Plaud? It works with Omi.</h2><div><p>Connect your Plaud Note or NotePin to Omi’s free app and use the same free apps on what it records. <a href="/blog/omi-with-plaud">See how to pair it</a>.</p><p class="fine">Omi lists these two models as supported. The Note Pro isn’t confirmed.</p></div></section>

${shelf('Guides', ['omi-with-claude', 'omi-with-chatgpt', 'make-an-omi-app', 'omi-vs-plaud', 'omi-cost'].map(by))}

<section class="wrap block"><h2>Questions</h2>${faqHtml(homeFaq(apps))}</section>`;
  return layout({ path: '/', page: 'home', title: 'Omi Developer: Free Omi Apps, Reviews and Guides', description: site.description, body,
    graph: [org, person, { '@type': 'WebSite', '@id': `${site.origin}/#site`, url: `${site.origin}/`, name: site.name, publisher: { '@id': orgId }, inLanguage: 'en-US' }, faqLd(homeFaq(apps))] });
}

export function appsIndex({ apps }) {
  const live = apps.filter((a) => a.status === 'prompt');
  const car = apps.filter((a) => a.status !== 'prompt');
  const body = `<section class="pagehead">${pendant}<div class="wrap pic"><h1>Free apps for Omi</h1><p class="lead">${inStore(apps) ? 'The work apps write your notes and can save them to your CRM. Prefer to do it yourself? Each page has the prompt to copy.' : 'The work apps are prompts you can read before you use them. Copy one, paste it into the Omi app, and keep it private to you.'} Tesla Connect is for your car.</p></div></section>
<section class="wrap block"><ul class="applist">${live.map(appRow).join('\n')}</ul></section>
<section class="shelf block"><div class="wrap split"><h2>${inStore(apps) ? 'How to add one from its prompt' : 'How to add one'}</h2>${installSteps}</div></section>
<section class="wrap block"><div class="head"><h2>${car[0].store ? 'For your car' : 'In testing'}</h2></div><ul class="applist">${car.map(appRow).join('')}</ul></section>
${buyBand('apps')}`;
  return layout({ path: '/apps', page: 'apps', image: 'apps', title: 'Free Omi Apps for Work: Prompts You Can Copy', description: 'Free Omi apps for real estate agents, sales reps, service techs and attorneys. Copy the prompt into the Omi app. No code, no account.', body,
    graph: [org, person, crumbs([['Home', '/'], ['Apps', '/apps']]), { '@type': 'ItemList', name: 'Free apps for Omi', itemListElement: live.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.name, url: url(`/apps/${a.slug}`) })) }] });
}

const installSteps = `<ol class="steps"><li>Copy the prompt.</li><li>In the Omi app, open Explore, then Create an App. Set it to private.</li><li>Paste the prompt in as a memory prompt, then install the app.</li><li>Have a conversation. The notes show up when it ends.</li></ol>`;

// Shown once an app is in the Omi store
const crmBlock = (a) => `<section class="shelf block" id="crm"><div class="wrap split"><div><h2>Works with your CRM</h2><p>Connect once. ${esc(a.crm)} It works with HubSpot and GoHighLevel, and with others through Zapier or Make. If it isn’t sure who someone is, it asks you.</p><p><a href="/privacy/${a.slug}">Read the privacy policy</a></p></div>
<ol class="steps"><li>Install ${esc(a.name)} in the Omi app and open it.</li><li>Agree to the privacy policy and type in the code Omi sends you.</li><li>Paste your CRM key once.</li><li>Have a conversation. Omi tells you when the notes are ready.</li></ol></div></section>\n`;

export function appPage(a, { apps }) {
  const path = `/apps/${a.slug}`;
  const graph = [org, person, crumbs([['Home', '/'], ['Apps', '/apps'], [a.name, path]])];
  const others = apps.filter((x) => x.slug !== a.slug && x.status === 'prompt').slice(0, 2);
  if (a.status === 'prompt') {
    const intro = a.store ? a.intro.replace('is a prompt for the Omi app', 'is an Omi app') : a.intro;
    graph.push({ '@type': 'SoftwareApplication', name: a.name, url: url(path), description: intro, applicationCategory: 'BusinessApplication', operatingSystem: 'iOS, Android (inside the Omi app)', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, author: { '@id': personId } });
    const body = `<section class="pagehead">${pendant}<div class="wrap pic"><p class="who">For ${esc(a.who.replace(/^[A-Z](?=[a-z])/, (c) => (a.who.startsWith('Tesla') ? c : c.toLowerCase())))}</p><h1>${esc(a.name)}</h1><p class="lead">${esc(intro)}</p><div class="acts">${a.store ? `${storeBtn(a)}<a href="#crm">See how it connects</a>` : `${copyBtn(a.slug, 'btn')}<a href="#prompt">Read it first</a>`}</div></div></section>
<section class="wrap block"><h2>What it does with a conversation</h2><div class="sheet">${sheet(a, 'h3')}</div></section>
${a.store ? crmBlock(a) : ''}<section class="${a.store ? 'wrap' : 'shelf'} block" id="prompt"><div class="${a.store ? '' : 'wrap '}split"><div><h2>${a.store ? 'Or use the prompt yourself' : 'The prompt'}</h2><p>${a.store ? 'This runs inside your own Omi account, without the CRM connection.' : 'This is the whole app.'} Change the sections to match how you work.</p>${installSteps}</div>
<div class="promptbox"><pre tabindex="0"><code>${esc(a.prompt)}</code></pre>${copyBtn(a.slug, 'btn')}${promptSource(a)}</div></div></section>
<section class="wrap block"><h2>Get better notes</h2><ul class="tips">${a.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p>Tell people when you’re recording. Some states require everyone in the conversation to agree.</p>${a.guide ? `<p class="after"><a href="/blog/${a.guide[0]}">${esc(a.guide[1])}</a></p>` : ''}</section>
${buyBand(`app-${a.slug}`)}
<section class="wrap block"><h2>Other apps</h2><ul class="applist">${others.map(appRow).join('')}</ul></section>`;
    return layout({ path, page: `app-${a.slug}`, image: `app-${a.slug}`, title: `${a.name}: Free Omi App for ${a.short}`, description: a.meta, body, graph });
  }
  graph.push(faqLd(a.faq));
  const get = a.store
    ? `<div class="acts"><a class="btn" href="${esc(a.store)}" rel="noopener">Get it in the Omi app</a><a href="#say">See what you can say</a></div>`
    : `<p class="lead state"><b>In testing.</b> ${esc(a.testing)}</p><div class="acts"><a class="btn" href="#say">See what you can say</a></div>`;
  const body = `<section class="pagehead">${pendant}<div class="wrap pic"><p class="who">For ${esc(a.who)}</p><h1>${esc(a.name)}</h1><p class="lead">${esc(a.intro)}</p>${get}</div></section>
<section class="wrap block"><h2>What it sounds like</h2><div class="sheet car">${sheet(a, 'h3')}</div></section>
<section class="shelf block" id="say"><div class="wrap split"><div><h2>What you can say</h2><p>Start with “Tesla” or “Hey Tesla.” You can ask for two things at once.</p></div>${rows(a.commands)}</div></section>
<section class="wrap block split"><div><h2>How setup ${a.store ? 'works' : 'will work'}</h2><p>You do this once.</p></div><ol class="steps">${a.setup.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>
<section class="wrap block"><h2>Questions</h2>${faqHtml(a.faq)}<p class="after">Need help? Email <a href="mailto:${site.email}">${site.email}</a>, or <a href="/privacy/tesla-connect">read the privacy policy</a>.</p></section>
${buyBand(`app-${a.slug}`)}
<section class="wrap block"><h2>Other apps</h2><ul class="applist">${others.map(appRow).join('')}</ul></section>`;
  return layout({ path, page: `app-${a.slug}`, image: `app-${a.slug}`, title: `${a.name}: Voice Control for Tesla With Omi`, description: a.meta, body, graph });
}

export function reviews({ posts }) {
  const list = posts.filter((p) => p.kind !== 'Tutorial');
  const body = `<section class="pagehead">${pendant}<div class="wrap pic"><h1>Omi reviews</h1><p class="lead">What Omi does well, what it costs, and what it won’t do. We build apps for Omi and our buy links are ads, so weigh our opinion with that in mind.</p></div></section>
<section class="wrap block"><h2>The short version</h2><div class="tablewrap" tabindex="0" role="region" aria-label="Which one to get"><table><thead><tr><th>If you</th><th>Get</th><th>Why</th></tr></thead><tbody>
<tr><td>Aren’t sure you’d use one</td><td>The free Omi app</td><td>It records with the phone you have</td></tr>
<tr><td>Meet people in person and want notes your way</td><td><a href="/blog/omi-ai-necklace-review-2026">Omi</a></td><td>You write the instructions</td></tr>
<tr><td>Can’t pick between Omi and Plaud</td><td><a href="/blog/omi-vs-plaud">See them side by side</a></td><td>One records by itself, one waits for a button</td></tr>
<tr><td>Already own a Plaud</td><td><a href="/blog/omi-with-plaud">Omi’s free app</a></td><td>It works with the Plaud Note and NotePin</td></tr>
<tr><td>Own a Limitless Pendant</td><td><a href="/blog/omi-vs-limitless">Keep it for now</a></td><td>Try it with Omi’s app first</td></tr>
</tbody></table></div></section>
<section class="wrap block"><h2>Read the full ones</h2><ul class="posts">${list.map(postRow).join('')}</ul></section>
${buyBand('reviews')}`;
  return layout({ path: '/reviews', page: 'reviews', image: 'reviews', title: 'Omi AI Reviews (2026): Is It Worth It?', description: 'What the Omi pendant does well, what it costs, what it won’t do, and how to use it with a Plaud or Limitless you already own.', body,
    graph: [org, person, crumbs([['Home', '/'], ['Reviews', '/reviews']])] });
}

export function blog({ posts }) {
  const body = `<section class="pagehead">${pendant}<div class="wrap pic"><h1>Guides</h1><p class="lead">How to get more out of Omi, one short guide at a time.</p></div></section>
<section class="wrap block"><ul class="posts">${posts.map(postRow).join('')}</ul></section>
<section class="shelf block"><div class="wrap split"><h2>Hear about new apps and guides</h2>${signupForm}</div></section>`;
  return layout({ path: '/blog', page: 'blog', image: 'blog', title: 'Omi Guides: Claude, ChatGPT, Apps and Prices', description: 'How to make an Omi app, use Omi with Claude, ChatGPT or a Plaud, and what Omi costs. Each post lists its sources and the date we checked.', body,
    graph: [org, person, crumbs([['Home', '/'], ['Guides', '/blog']]), { '@type': 'Blog', url: url('/blog'), name: `${site.name} blog`, publisher: { '@id': orgId }, blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: url(`/blog/${p.slug}`), datePublished: p.date, dateModified: p.updated })) }] });
}

export function post(p, { posts }) {
  const path = `/blog/${p.slug}`;
  const related = posts.filter((x) => x.slug !== p.slug).sort((a, b) => (b.kind === p.kind) - (a.kind === p.kind)).slice(0, 3);
  const body = `<article><header class="pagehead"><div class="wrap"><h1>${esc(p.title)}</h1>
<p class="by">By ${site.author}. Updated <time datetime="${p.updated}">${longDate(p.updated)}</time>.</p></div></header>
<div class="wrap reading"><aside class="toc"><nav aria-label="On this page"><h2>On this page</h2><ul>${p.toc.map((h) => `<li><a href="#${h.id}">${h.html}</a></li>`).join('')}</ul></nav></aside>
<div class="prose"><div class="answer"><h2>The short answer</h2><p>${esc(p.answer)}</p></div>
${p.html}
<h2 id="questions">Questions</h2>${faqHtml(p.faq)}
<h2 id="sources">Sources</h2><p>Checked ${longDate(p.updated)}.</p><ul class="sources">${p.sources.map(([l, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(l)}</a></li>`).join('')}</ul></div></div></article>
${buyBand(`post-${p.slug}`)}
${shelf('Read next', related)}`;
  return layout({ path, page: `post-${p.slug}`, image: p.slug, type: 'article', title: p.seoTitle, description: p.description, published: p.date, modified: p.updated, markdown: `${path}.md`, body,
    graph: [org, person, crumbs([['Home', '/'], ['Guides', '/blog'], [p.title, path]]),
      { '@type': p.kind === 'Tutorial' ? 'TechArticle' : 'Article', headline: p.title, description: p.description, abstract: p.answer, image: `${site.origin}/og/${p.slug}.png`, datePublished: p.date, dateModified: p.updated, author: { '@id': personId }, publisher: { '@id': orgId }, mainEntityOfPage: url(path), citation: p.sources.map(([, u]) => u), inLanguage: 'en-US' },
      faqLd(p.faq)] });
}

export function privacy() {
  const body = `<section class="pagehead"><div class="wrap"><h1>Privacy</h1><p class="lead">What this site keeps, in plain words.</p></div></section>
<div class="wrap block"><div class="prose">
${signups ? `<h2>Email sign-up</h2><p>If you sign up, we store your email address and the date. We use it to tell you about new apps and guides. We don’t sell it or share it with advertisers.</p>` : ''}
<h2>Buy links</h2><p>${signups ? 'When someone taps a Buy Omi link, we add one to a count for that page and day. We don’t store who tapped it. ' : ''}Omi’s site${signups ? ' then' : ''} uses its own cookies to credit us for a sale, under Omi’s privacy policy.</p>
<h2>Cookies and tracking</h2><p>This site sets no cookies and runs no ad trackers.</p>
<h2>Hosting</h2><p>Our host processes your IP address to deliver pages and block abuse.</p>
<h2>The prompts</h2><p>You run our prompts inside your own Omi account. We never receive your recordings, transcripts or notes from them.</p>
<h2>Apps that connect to your CRM</h2><p>If you install one of our apps instead of copying its prompt, it has its own policy: ${['showing-notes', 'sales-signal', 'field-report', 'deposition-digest'].map((s) => `<a href="/privacy/${s}">${s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')}</a>`).join(', ')}.</p>
<h2>Tesla Connect</h2><p>The Tesla app has <a href="/privacy/tesla-connect">its own privacy policy</a>. It lists what the app keeps, who sees it and how to delete it.</p>
<h2>Ask us</h2><p>To see or delete what we have about you, email <a href="mailto:${site.email}">${site.email}</a>.</p>
<p class="fine">Updated December 30, 2026.</p></div></div>`;
  return layout({ path: '/privacy', page: 'privacy', title: 'Privacy | Omi Developer', description: `What Omi Developer stores${signups ? ': your email if you sign up, and a daily count of buy link taps.' : ', and what Tesla Connect keeps if you link a car.'} No cookies and no ad trackers.`, body, graph: [org, person] });
}

// The same policy the app shows at sign-up
export function teslaPrivacy() {
  const text = teslaPolicy.replace(/^<!--.*?-->\n/, '');
  const cut = text.indexOf('<h2>');
  const body = `<section class="pagehead"><div class="wrap"><p class="who">Tesla Connect for Omi</p><h1>Privacy Policy</h1><p>Last updated December 28, 2026</p>${text.slice(0, cut)}</div></section>
<div class="wrap block"><div class="prose">${text.slice(cut)}</div></div>`;
  return layout({ path: '/privacy/tesla-connect', page: 'privacy-tesla-connect', image: 'app-tesla-connect', title: 'Privacy Policy | Tesla Connect for Omi', description: 'What Tesla Connect for Omi keeps, what it doesn’t, who else is involved, and how to delete your data.', body, graph: [org, person] });
}

// The same policy the setup page shows. Built in omi-app-factory, apps/notes-server.
export function appPrivacy(a) {
  const body = `<section class="pagehead"><div class="wrap"><p class="who">${esc(a.name)} for Omi</p><h1>Privacy Policy</h1><p>Last updated December 30, 2026</p></div></section>
<div class="wrap block"><div class="prose">${appPolicy(a.slug)}</div></div>`;
  return layout({ path: `/privacy/${a.slug}`, page: `privacy-${a.slug}`, image: `app-${a.slug}`, title: `Privacy Policy | ${a.name} for Omi`, description: `What ${a.name} for Omi keeps, what it doesn’t, who else is involved, and how to delete your data.`, body, graph: [org, person] });
}

export function notFound() {
  const body = `<section class="pagehead"><div class="wrap"><h1>That page isn’t here</h1><p class="lead">It may have moved when we rebuilt the site.</p><div class="acts">${comingSoon ? '<a href="/">Go to the front page</a>' : '<a class="btn" href="/apps">See the apps</a><a href="/blog">Read the guides</a>'}</div></div></section>`;
  return layout({ path: '/404', page: '404', noindex: true, title: 'Page not found | Omi Developer', description: 'This page does not exist.', body });
}
