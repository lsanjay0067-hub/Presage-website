import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const SITE = 'https://www.presageretention.com';
const files = await readdir(new URL('blog/', root));
const SLUGS = files.filter((f) => f.endsWith('.html') && f !== 'index.html').map((f) => f.slice(0, -5)).sort();
const graphOf = (html) => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const unescape = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

test('blog: twelve or more posts, each with a page, a Markdown mirror and nothing left over', () => {
  assert.ok(SLUGS.length >= 12, `${SLUGS.length} posts`);
  const expected = ['feed.xml', 'index.html', 'index.md', ...SLUGS.flatMap((s) => [`${s}.html`, `${s}.md`])].sort();
  assert.deepEqual([...files].sort(), expected);
  for (const slug of SLUGS) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, slug);
});

test('blog posts: title, description, canonical and social tags fit search snippets', async () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const slug of SLUGS) {
    const html = await read(`blog/${slug}.html`);
    const title = unescape(html.match(/<title>([^<]+)<\/title>/)[1]);
    const desc = unescape(html.match(/<meta name="description" content="([^"]+)">/)[1]);
    assert.ok(title.endsWith(' | Presage Retention') && title.length <= 65, `${slug} title ${title.length}`);
    assert.ok(desc.length >= 70 && desc.length <= 160, `${slug} description ${desc.length}`);
    titles.add(title);
    descriptions.add(desc);
    assert.ok(html.includes(`<link rel="canonical" href="${SITE}/blog/${slug}">`), slug);
    assert.ok(html.includes(`<meta property="og:url" content="${SITE}/blog/${slug}">`), slug);
    assert.ok(html.includes('<meta property="og:type" content="article">'), slug);
    assert.ok(html.includes('<meta name="robots" content="index, follow, max-image-preview:large">'), slug);
    assert.ok(html.includes(`<link rel="alternate" type="text/markdown" href="/blog/${slug}.md"`), slug);
    assert.ok(html.includes('<link rel="alternate" type="application/rss+xml" href="/blog/feed.xml"'), slug);
    assert.equal(html.match(/<h1[\s>]/g).length, 1, `${slug} has one h1`);
    assert.equal(html.match(/<script src="\/script\.js" defer><\/script>/g).length, 1, `${slug} loads script.js once`);
    assert.equal(html.match(/<link rel="stylesheet" href="\/styles\.css">/g).length, 1, slug);
    // assets are root-relative: a post lives one folder down
    assert.ok(!/(?:href|src)="(?:\.\/)?(?:Assets|styles\.css|script\.js)/.test(html), `${slug} has a relative asset`);
  }
  assert.equal(titles.size, SLUGS.length, 'titles are unique');
  assert.equal(descriptions.size, SLUGS.length, 'descriptions are unique');
});

test('blog posts: BlogPosting, breadcrumb and FAQ structured data match the page', async () => {
  for (const slug of SLUGS) {
    const html = await read(`blog/${slug}.html`);
    const graph = graphOf(html);
    const post = graph.find((n) => n['@type'] === 'BlogPosting');
    assert.equal(post.url, `${SITE}/blog/${slug}`);
    assert.equal(post.author['@id'], `${SITE}/#founder`);
    assert.equal(post.author.name, 'Sanjay Tamang');
    assert.equal(post.publisher['@id'], `${SITE}/#business`);
    assert.match(post.datePublished, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(post.dateModified >= post.datePublished, slug);
    assert.ok(post.wordCount >= 600, `${slug} ${post.wordCount} words`);
    assert.equal(unescape(html.match(/<h1>([^<]+)<\/h1>/)[1]), post.headline, slug);
    const crumbs = graph.find((n) => n['@type'] === 'BreadcrumbList').itemListElement;
    assert.deepEqual(crumbs.map((c) => c.item), [`${SITE}/`, `${SITE}/blog`, `${SITE}/blog/${slug}`]);
    // every FAQ in the structured data is a visible question on the page
    const faq = graph.find((n) => n['@type'] === 'FAQPage').mainEntity;
    assert.ok(faq.length >= 3, slug);
    const visible = [...html.matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => unescape(m[1]));
    for (const q of faq) {
      assert.ok(visible.includes(q.name), `${slug}: ${q.name}`);
      assert.ok(q.acceptedAnswer.text.length > 40 && !/[[\]*]/.test(q.acceptedAnswer.text), `${slug}: plain-text answer`);
    }
    assert.match(html, /<a href="\/sanjay" rel="author">Sanjay Tamang<\/a>/);
    assert.match(html, /<time datetime="\d{4}-\d{2}-\d{2}">/);
  }
});

test('blog posts: house style, a booking CTA, related reading and working internal links', async () => {
  const known = new Set(['/', '/blog', '/process', '/services', '/work-with-us', '/sanjay', '/about', '/privacy', '/terms', '/security', ...SLUGS.map((s) => `/blog/${s}`)]);
  const home = await read('index.html');
  for (const slug of SLUGS) {
    const html = await read(`blog/${slug}.html`);
    const md = await read(`blog/${slug}.md`);
    for (const [name, text] of [['html', html], ['md', md]]) {
      assert.ok(!/[–—]/.test(text), `${slug}.${name} has a dash`);
      assert.ok(!/lorem ipsum|TODO|TKTK/i.test(text), `${slug}.${name} has placeholder text`);
    }
    assert.match(html, /<aside class="post-takeaways"/);
    assert.match(html, /<a class="button button-primary button-glow js-cta" href="\/work-with-us">/);
    const related = html.slice(html.indexOf('class="section post-related"'));
    const cards = [...related.matchAll(/<h3><a href="\/blog\/([^"]+)">/g)].map((m) => m[1]);
    assert.ok(cards.length >= 2 && !cards.includes(slug), `${slug} related`);
    for (const m of html.matchAll(/href="(\/[^"]*)"/g)) {
      const [path, hash] = m[1].split('#');
      if (/\.[a-z0-9]+$/.test(path)) await access(new URL(path.slice(1), root));
      else assert.ok(known.has(path || '/'), `${slug} links ${m[1]}`);
      if (hash && (path === '/' || path === '')) assert.ok(home.includes(`id="${hash}"`), `${slug} links /#${hash}`);
    }
    // the Markdown mirror carries the same article
    assert.ok(md.startsWith(`# ${unescape(html.match(/<h1>([^<]+)<\/h1>/)[1])}\n`), slug);
    assert.ok(md.includes('## The short version') && md.includes('## Questions founders ask me'), slug);
    for (const m of md.matchAll(/\]\((https:\/\/www\.presageretention\.com[^)]*)\)/g)) {
      const { pathname } = new URL(m[1]);
      assert.ok(known.has(pathname) || /\.md$/.test(pathname), `${slug}.md links ${m[1]}`);
      if (/\.md$/.test(pathname)) await access(new URL(pathname.slice(1), root));
    }
  }
});

test('blog index: lists every post once, grouped by topic, with Blog structured data', async () => {
  const html = await read('blog/index.html');
  assert.ok(html.includes(`<link rel="canonical" href="${SITE}/blog">`));
  assert.ok(html.includes('<link rel="alternate" type="text/markdown" href="/blog/index.md"'));
  const title = unescape(html.match(/<title>([^<]+)<\/title>/)[1]);
  assert.ok(title.length <= 65, `title ${title.length}`);
  assert.equal(html.match(/<h1[\s>]/g).length, 1);
  const listed = [...html.matchAll(/<h3><a href="\/blog\/([^"]+)">/g)].map((m) => m[1]);
  assert.deepEqual([...listed].sort(), SLUGS);
  for (const id of ['retention', 'klaviyo', 'subscriptions']) {
    assert.ok(html.includes(`<section class="section blog-group" id="${id}"`), id);
    assert.ok(html.includes(`<a href="#${id}">`), id);
  }
  const graph = graphOf(html);
  const blog = graph.find((n) => n['@type'] === 'Blog');
  assert.deepEqual(blog.blogPost.map((p) => p.url).sort(), SLUGS.map((s) => `${SITE}/blog/${s}`));
  assert.deepEqual(graph.find((n) => n['@type'] === 'BreadcrumbList').itemListElement.map((c) => c.item), [`${SITE}/`, `${SITE}/blog`]);
  const md = await read('blog/index.md');
  for (const slug of SLUGS) assert.ok(md.includes(`${SITE}/blog/${slug}.md`), slug);
});

test('blog feed: valid RSS listing every post', async () => {
  const xml = await read('blog/feed.xml');
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<rss version="2\.0"/);
  assert.match(xml, /<\/channel>\n<\/rss>\n$/);
  const links = [...xml.matchAll(/<item>\s*<title>[^<]+<\/title>\s*<link>([^<]+)<\/link>/g)].map((m) => m[1]);
  assert.deepEqual(links.sort(), SLUGS.map((s) => `${SITE}/blog/${s}`));
  for (const m of xml.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)) assert.ok(!Number.isNaN(Date.parse(m[1])), m[1]);
  const config = JSON.parse(await read('vercel.json'));
  const feed = config.headers.find((h) => h.source === '/blog/feed.xml');
  assert.equal(feed.headers[0].value, 'application/rss+xml; charset=utf-8');
});

test('blog is reachable: home section, nav, llms files and the 404 page', async () => {
  const home = await read('index.html');
  const section = home.slice(home.indexOf('<section class="section blog-section" id="blog"'), home.indexOf('id="faqs"'));
  const cards = [...section.matchAll(/<h3><a href="\/blog\/([^"]+)">/g)].map((m) => m[1]);
  assert.equal(cards.length, 3);
  for (const slug of cards) assert.ok(SLUGS.includes(slug), slug);
  // each home card repeats its post's own title, description and reading time
  for (const [, slug, title, desc, minutes] of section.matchAll(/<h3><a href="\/blog\/([^"]+)">([^<]+)<\/a><\/h3>\s*<p>([^<]+)<\/p>\s*<p class="post-card-meta">(\d+) min read<\/p>/g)) {
    const post = await read(`blog/${slug}.html`);
    assert.equal(title, post.match(/<h1>([^<]+)<\/h1>/)[1], slug);
    assert.equal(desc, post.match(/<meta name="description" content="([^"]+)">/)[1], slug);
    assert.ok(post.includes(`${minutes} min read`), `${slug} reading time`);
  }
  assert.match(section, /<a href="\/blog">Read all articles<\/a>/);
  const nav = graphOf(home).find((n) => n['@type'] === 'ItemList').itemListElement;
  assert.ok(nav.some((i) => i.url === `${SITE}/blog`));
  assert.deepEqual(nav.map((i) => i.position), nav.map((_, i) => i + 1));
  assert.match(await read('index.md'), /## From the blog/);
  const llms = await read('llms.txt');
  const full = await read('llms-full.txt');
  assert.match(llms, /^## Blog$/m);
  assert.ok(llms.indexOf('## Blog') < llms.indexOf('## Optional'));
  for (const slug of SLUGS) {
    assert.ok(llms.includes(`${SITE}/blog/${slug}.md`), `llms.txt ${slug}`);
    assert.equal(full.split(`url="${SITE}/blog/${slug}">`).length, 2, `llms-full.txt has ${slug} once`);
  }
  assert.equal(full.split(`url="${SITE}/blog">`).length, 2);
  assert.equal(full.match(/<page /g).length, full.match(/<\/page>/g).length);
});

test('the public site leaves out tests, tools and editor settings', async () => {
  const ignored = (await read('.vercelignore')).split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  for (const dir of ['tests', 'tools', '.claude']) assert.ok(ignored.includes(dir), dir);
  // the site is plain static files: a "build" script would make Vercel run it, and the deploy would fail
  const { scripts } = JSON.parse(await read('package.json'));
  for (const name of ['build', 'vercel-build', 'now-build']) assert.ok(!(name in scripts), `package.json must not define "${name}"`);
  // nothing the site needs is ignored
  for (const entry of ignored) assert.ok(!/^(blog|Assets|middleware|vercel|package|index|styles|script)/.test(entry), entry);
});
