import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access, readdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const SITE = 'https://www.presageretention.com';
// Map a site URL onto the file Vercel serves for it.
const fileFor = (url) => {
  const { pathname } = new URL(url);
  if (pathname === '/') return 'index.html';
  if (pathname === '/blog') return 'blog/index.html';
  // vercel.json cleanUrls: /privacy is served from privacy.html
  return /\.[a-z0-9]+$/.test(pathname) ? pathname.slice(1) : `${pathname.slice(1)}.html`;
};

test('llms.txt follows the llmstxt.org structure and has when-to-use guidance', async () => {
  const text = await read('llms.txt');
  const lines = text.split('\n');
  assert.match(lines[0], /^# \S/, 'starts with an H1');
  assert.equal(text.match(/^# /gm).length, 1, 'exactly one H1');
  assert.match(lines[2], /^> \S/, 'summary blockquote follows the H1');
  assert.match(text, /^## When to use Presage$/m);
  assert.match(text, /^## How an agent should engage$/m);
  assert.match(text, /^## Optional$/m);
  const links = [...text.matchAll(/\[[^\]]+\]\((https:\/\/[^)]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length >= 4);
  for (const link of links.filter((l) => l.startsWith(SITE))) {
    await access(new URL(fileFor(link), root));
  }
});

test('sitemap.xml is a valid urlset listing every indexable page', async () => {
  const xml = await read('sitemap.xml');
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<\/urlset>\n$/);
  const entries = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>/g)];
  assert.equal(entries.length, (xml.match(/<url>/g) || []).length, 'every <url> has loc and lastmod');
  const locs = entries.map((e) => e[1]);
  // every blog post on disk is listed, and nothing is listed that is not there
  const posts = (await readdir(new URL('blog/', root))).filter((f) => f.endsWith('.html') && f !== 'index.html').map((f) => `/blog/${f.slice(0, -5)}`);
  assert.ok(posts.length >= 12);
  assert.deepEqual(locs.sort(), ['/', '/about', '/privacy', '/process', '/sanjay', '/security', '/services', '/terms', '/work-with-us', '/blog', ...posts].map((p) => `${SITE}${p}`).sort());
  for (const [, loc, lastmod] of entries) {
    assert.match(lastmod, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!Number.isNaN(Date.parse(lastmod)));
    await access(new URL(fileFor(loc), root));
  }
});

test('robots.txt points to the sitemap', async () => {
  assert.match(await read('robots.txt'), new RegExp(`^Sitemap: ${SITE}/sitemap\\.xml$`, 'm'));
});

test('HTML pages declare canonical URLs and their Markdown alternates', async () => {
  for (const [file, path] of [['index.html', '/'], ['privacy.html', '/privacy'], ['terms.html', '/terms']]) {
    const html = await read(file);
    assert.ok(html.includes(`<link rel="canonical" href="${SITE}${path}">`), file);
    const md = html.match(/<link rel="alternate" type="text\/markdown" href="([^"]+)"/)[1];
    await access(new URL(md.slice(1), root));
  }
});

test('homepage names the brand with its product in title and structured data', async () => {
  const html = await read('index.html');
  assert.match(html, /<title>Presage Retention \| On-Brand Email &amp; SMS Marketing for Ecommerce<\/title>/);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const site = graph.find((n) => n['@type'] === 'WebSite');
  const business = graph.find((n) => n['@type'] === 'ProfessionalService');
  assert.equal(site.name, 'Presage Retention');
  assert.equal(business.name, 'Presage Retention');
  assert.equal(business.url, `${SITE}/`);
  // the logo Google shows must be visible on white: the dark square icon, not the white wordmark
  assert.equal(business.logo.url, `${SITE}/Assets/icon-192.png`);
  // site navigation lists the homepage sections plus both legal pages
  const nav = graph.find((n) => n['@type'] === 'ItemList').itemListElement.map((i) => i.url);
  for (const url of [`${SITE}/process`, `${SITE}/services`, `${SITE}/#faqs`, `${SITE}/work-with-us`, `${SITE}/security`, `${SITE}/privacy`, `${SITE}/terms`]) assert.ok(nav.includes(url), url);
});

test('privacy and terms pages carry their own titles, breadcrumbs and clean canonical URLs', async () => {
  for (const [file, slug, title] of [['privacy.html', 'privacy', 'Privacy Policy'], ['terms.html', 'terms', 'Terms &amp; Conditions']]) {
    const html = await read(file);
    assert.ok(html.includes(`<title>${title} | Presage Retention</title>`), file);
    assert.ok(html.includes(`<link rel="canonical" href="${SITE}/${slug}">`), file);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
    const crumbs = graph.find((n) => n['@type'] === 'BreadcrumbList').itemListElement;
    assert.deepEqual(crumbs.map((c) => c.item), [`${SITE}/`, `${SITE}/${slug}`]);
  }
});

test('static 404 page links to the sitemap and llms.txt with root-relative assets', async () => {
  const html = await read('404.html');
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.match(html, /href="\/sitemap\.xml"/);
  assert.match(html, /href="\/llms\.txt"/);
  assert.ok(!/(?:href|src)="\.?\/?(?:Assets|styles\.css|script\.js)/.test(html.replace(/(?:href|src)="\/(?:Assets|styles\.css|script\.js)/g, '')));
});

test('vercel.json is valid and sends Vary: Accept', async () => {
  const config = JSON.parse(await read('vercel.json'));
  const pages = config.headers.find((h) => h.headers.some((x) => x.key === 'Vary'));
  assert.deepEqual(pages.headers, [{ key: 'Vary', value: 'Accept' }]);
  // pages vary by Accept (Markdown negotiation); assets do not
  const re = new RegExp(`^${pages.source}$`);
  for (const p of ['/', '/privacy', '/terms', '/missing-page']) assert.ok(re.test(p), p);
  for (const p of ['/Assets/wall-1.avif', '/styles.css', '/script.js', '/sitemap.xml', '/llms.txt', '/index.md']) assert.ok(!re.test(p), p);
  assert.equal(config.cleanUrls, true);
});

test('SEO/AEO: titles and descriptions fit search snippets on every page', async () => {
  for (const slug of ['index', 'about', 'sanjay', 'process', 'services', 'work-with-us', 'security', 'privacy', 'terms']) {
    const html = await read(`${slug}.html`);
    const title = html.match(/<title>([^<]+)<\/title>/)[1].replace(/&amp;/g, '&');
    const desc = html.match(/<meta name="description" content="([^"]+)">/)[1];
    assert.ok(title.length <= 65, `${slug} title ${title.length}`);
    assert.ok(desc.length >= 70 && desc.length <= 160, `${slug} description ${desc.length}`);
    assert.match(html, /<link rel="alternate" hreflang="x-default" href="https:\/\/www\.presageretention\.com\/[^"]*">/);
    assert.match(html, /<meta name="twitter:title" content="/);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
    const page = graph.find((n) => ['WebPage', 'ContactPage', 'AboutPage', 'ProfilePage'].includes(n['@type']));
    assert.match(page.dateModified, /^\d{4}-\d{2}-\d{2}$/, slug);
  }
});

test('AEO: founder entity, process steps, crawler files', async () => {
  const graph = JSON.parse((await read('index.html')).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const person = graph.find((n) => n['@type'] === 'Person');
  assert.equal(person.name, 'Sanjay Tamang');
  assert.equal(graph.find((n) => n['@type'] === 'ProfessionalService').founder['@id'], person['@id']);
  const proc = JSON.parse((await read('process.html')).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.equal(proc.find((n) => n['@type'] === 'HowTo').step.length, 5);
  const robots = await read('robots.txt');
  for (const bot of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) assert.match(robots, new RegExp(`^User-agent: ${bot}$`, 'm'));
  const full = await read('llms-full.txt');
  for (const slug of ['about', 'services', 'process', 'work-with-us', 'security', 'privacy', 'terms']) assert.ok(full.includes(`${SITE}/${slug}"`), slug);
  assert.match(await read('llms.txt'), /llms-full\.txt/);
});
