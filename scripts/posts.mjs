import { readFile, readdir } from 'node:fs/promises';
import { Marked } from 'marked';
import YAML from 'yaml';

// Curly apostrophes everywhere except inside code
const curl = (s) => s.replace(/(\w)(?:'|&#39;)(?=\w)/g, '$1\u2019');
const curlDeep = (v) => (typeof v === 'string' ? (v.startsWith('https://') ? v : curl(v)) : Array.isArray(v) ? v.map(curlDeep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, curlDeep(x)])) : v);
const curlHtml = (html) => html.split(/(<pre[\s\S]*?<\/pre>|<code>[\s\S]*?<\/code>|<[^>]+>)/).map((part, i) => (i % 2 ? part : curl(part))).join('');

export async function loadPosts() {
  const files = (await readdir('content/posts')).filter((f) => f.endsWith('.md'));
  const posts = await Promise.all(files.map(async (file) => {
    const [, front, markdown] = (await readFile(`content/posts/${file}`, 'utf8')).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    const toc = [];
    const marked = new Marked({ renderer: {
      heading({ tokens, depth, text }) {
        const html = this.parser.parseInline(tokens);
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (depth === 2) toc.push({ id, html });
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
    } });
    const html = marked.parse(markdown)
      .replaceAll('<table>', '<div class="tablewrap" tabindex="0" role="region" aria-label="Table"><table>').replaceAll('</table>', '</table></div>')
      .replaceAll('<th></th>', '<td></td>')
      .replaceAll('<pre>', '<pre tabindex="0">');
    return { slug: file.replace('.md', ''), ...curlDeep(YAML.parse(front)), markdown: markdown.trim(), html: curlHtml(html), toc: toc.map((h) => ({ ...h, html: curlHtml(h.html) })) };
  }));
  const lead = ['omi-with-claude', 'omi-with-chatgpt', 'make-an-omi-app', 'omi-with-plaud', 'omi-ai-necklace-review-2026', 'omi-cost'];
  const rank = (p) => (lead.includes(p.slug) ? lead.indexOf(p.slug) : 99);
  return posts.sort((a, b) => rank(a) - rank(b) || b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
