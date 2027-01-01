"""Packs the built site into one self-contained page for sharing a private preview. Run after `npm run build`.
Usage: python3 scripts/preview.py out.html"""
import base64, json, os, re, sys
b = lambda p, m: f'data:{m};base64,' + base64.b64encode(open('dist' + p, 'rb').read()).decode()
css = re.sub(r'/fonts/[\w-]+\.woff2', lambda m: b(m[0], 'font/woff2'), open('dist/site.css').read())
files = ['/img/box.webp'] + ['/clips/' + f for f in sorted(os.listdir('dist/clips'))]
kind = {'webp': 'image/webp', 'jpg': 'image/jpeg', 'mp4': 'video/mp4'}
media = {p: b(p, kind[p.split('.')[-1]]) for p in files}
for p in files: css = css.replace(p, media[p])
pages = []
for root, _, files in os.walk('dist'):
    for f in sorted(files):
        path = os.path.join(root, f)[4:]
        if not f.endswith('.html') or path.startswith('/sales-signal') or f == '404.html': continue
        s = open('dist' + path).read()
        body = re.search(r'<body data-page="([^"]+)"[^>]*>(.*)</body>', s, re.S)
        if not body: continue  # the apps' own setup pages stay as they are
        route = '/' if path == '/index.html' else path[:-5]
        pages.append(f'<template data-route="{route}" data-name="{body[1]}">' + re.sub(r' (?:data-)?src="(/(?:img|clips)/[^"]+)"', r' data-at="\1"', body[2]) + '</template>')
js = open('dist/site.js').read()
tabs, rest = js.split('// Copy buttons'); live = '// Copy buttons' + rest.split('// Count taps')[0]
router = '''
const MEDIA = %s;
// iPhones only play video from a blob address
for (const k in MEDIA) if (k.endsWith('.mp4')) MEDIA[k] = URL.createObjectURL(new Blob([Uint8Array.from(atob(MEDIA[k].split(',')[1]), (c) => c.charCodeAt(0))], { type: 'video/mp4' }));
const site = document.getElementById('site');
const fit = () => { const r = document.documentElement; r.style.zoom = ''; const w = Math.min(screen.width, screen.height); if (w <= 512 && innerWidth > w * 1.3) r.style.zoom = innerWidth / w; };
fit(); addEventListener('resize', fit);
const wire = () => {%s
for (const f of site.querySelectorAll('form:has([data-result])')) f.onsubmit = f.querySelector('button').onclick = (e) => { e.preventDefault(); f.querySelector('[data-result]').textContent = 'Preview only. Nothing was saved.'; }; };
const show = (route, id) => { const t = document.querySelector(`template[data-route="${route}"]`) ?? document.querySelector('template[data-route="/"]'); site.replaceChildren(t.content.cloneNode(true)); for (const i of site.querySelectorAll('[data-at]')) i.tagName === 'VIDEO' ? i.dataset.src = MEDIA[i.dataset.at] : i.src = MEDIA[i.dataset.at]; document.body.dataset.page = t.dataset.name; document.body.className = t.dataset.name === 'home' ? '' : 'inner'; wire(); (id && document.getElementById(id) || site).scrollIntoView({ behavior: 'instant' }); };
site.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; const h = a.getAttribute('href'); if (h.startsWith('http')) { a.target = '_blank'; return; } e.preventDefault(); const [p, id] = h.split('#'); if (p && !/\\.\\w+$/.test(p)) show(p, id); else if (id) document.getElementById(id)?.scrollIntoView(); });
show('/');''' % (json.dumps(media), tabs)
out = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Omi Developer website preview</title><meta name="claude:search" content="A private preview of the Omi Developer website. Full screen photos of real jobs, spoken lines that turn into notes, a Tesla voice command demo, five free apps for the Omi necklace, guides and prices."><style>{css}
#site{{display:flex;flex-direction:column;flex:1;position:relative}}@media(max-width:23rem){{body{{overflow-x:clip}}}}</style></head><body><div id="site"></div>{''.join(pages)}<script>{live}{router}</script></body></html>'''
out = out.replace('@media(max-width:27rem)', '@media(max-width:27rem),(max-device-width:27rem)')
out = out.replace('@media(max-width:23rem)', '@media(max-width:23rem),(max-device-width:23rem)')
out = re.sub(r'@media\((max-width:61\.99rem)\)', r'@media(\1),(max-device-width:32rem)', out)
out = re.sub(r'@media\((min-width:(?:40|62)rem)\)', r'@media(\1) and (min-device-width:32.01rem)', out)
open(sys.argv[1], 'w').write(out); print(len(out), len(pages))
