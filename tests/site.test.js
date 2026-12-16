import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access, readdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const ROOT_PAGES = ['index.html', 'privacy.html', 'terms.html', '404.html', 'process.html', 'services.html', 'work-with-us.html', 'security.html', 'about.html', 'sanjay.html'];
// the blog index and every post share the same head, header and footer
const BLOG_PAGES = (await readdir(new URL('blog/', root))).filter((f) => f.endsWith('.html')).sort().map((f) => `blog/${f}`);
const PAGES = [...ROOT_PAGES, ...BLOG_PAGES];

test('every page links the dark search icons, and the files exist', async () => {
  for (const page of PAGES) {
    const html = await read(page);
    for (const href of ['/favicon.ico', '/Assets/icon-96.png', '/Assets/icon-192.png', '/Assets/apple-touch-icon.png']) {
      assert.ok(html.includes(`href="${href}"`), `${page} links ${href}`);
      await access(new URL(href.slice(1), root));
    }
  }
});

test('every page shares the header and footer that link the real pages', async () => {
  for (const page of PAGES) {
    const html = await read(page);
    const nav = html.match(/<div class="nav-links">([\s\S]*?)<\/div>/)[1];
    for (const href of ['/process', '/services', '/#results', '/blog', '/#faqs']) assert.ok(nav.includes(`href="${href}"`), `${page} nav ${href}`);
    const footer = html.slice(html.indexOf('<footer'));
    for (const href of ['/about', '/process', '/services', '/blog', '/work-with-us', '/privacy', '/terms', '/security']) assert.ok(footer.includes(`href="${href}"`), `${page} footer ${href}`);
    // booking buttons point at the booking page, never at a same-page anchor
    for (const m of html.matchAll(/class="[^"]*js-cta[^"]*" href="([^"]+)"/g)) assert.equal(m[1], '/work-with-us', page);
  }
});

test('new pages: own title, description, canonical, breadcrumb and Markdown mirror', async () => {
  const SITE = 'https://www.presageretention.com';
  const titles = new Set();
  for (const slug of ['about', 'process', 'services', 'work-with-us', 'security']) {
    const html = await read(`${slug}.html`);
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    assert.match(title, /\| Presage Retention$/, slug);
    assert.ok(!titles.has(title), `${slug} title is unique`); titles.add(title);
    const desc = html.match(/<meta name="description" content="([^"]+)">/)[1];
    assert.ok(desc.length > 90 && desc.length < 260, `${slug} description length ${desc.length}`);
    assert.ok(html.includes(`<link rel="canonical" href="${SITE}/${slug}">`), slug);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${slug} has one h1`);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
    const crumbs = graph.find((n) => n['@type'] === 'BreadcrumbList').itemListElement.map((c) => c.item);
    assert.deepEqual(crumbs, [`${SITE}/`, `${SITE}/${slug}`]);
    await access(new URL(`${slug}.md`, root));
  }
  const booking = await read('work-with-us.html');
  assert.match(booking, /<h1>Partner with Presage to grow your brand's retention\.<\/h1>/);
  assert.match(booking, /class="calendly-inline-widget"/);
});

test('footer closes with the oversized wordmark below the copyright row', async () => {
  for (const page of PAGES) {
    const html = await read(page);
    const bottom = html.indexOf('class="footer-bottom"');
    const wordmark = html.indexOf('class="footer-wordmark"');
    assert.ok(bottom > 0 && wordmark > bottom, page);
  }
});

test('homepage FAQs lead with what Presage is, mirrored in FAQPage structured data', async () => {
  const html = await read('index.html');
  const questions = [...html.matchAll(/<button class="faq-question"[^>]*>\s*<span[^>]*><\/span>\s*<span>([^<]+)<\/span>/g)].map((m) => m[1]);
  assert.equal(questions.length, 10);
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const faq = blocks.find((b) => b['@type'] === 'FAQPage');
  assert.ok(faq, 'FAQPage JSON-LD present');
  const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&');
  assert.deepEqual(faq.mainEntity.map((q) => q.name), questions.map(decode));
  assert.equal(questions[0], 'What is Presage Retention?');
  assert.equal(questions[1], 'How do you work with brands over the long term?');
  assert.ok(questions.indexOf('How does pricing work?') > 4, 'pricing is not near the top');
});

test('hero: left-aligned copy, one announcement pill, no teardown line, partners under the button', async () => {
  const html = await read('index.html');
  assert.match(html, /<h1[^>]*><span>Product into rituals<\/span>/);
  assert.match(html, /<p class="hero-badge hero-rise"><span>Now taking 2 more brands for holiday sales<\/span><strong>One spot left<\/strong><\/p>/);
  assert.ok(!html.includes('hero-note') && !html.includes('You leave with a teardown'));
  const button = html.indexOf('class="button button-primary button-glow js-cta hero-rise"');
  const partners = html.indexOf('class="hero-partners');
  assert.ok(button > 0 && partners > button);
  const css = await read('styles.css');
  assert.match(css, /\n\.hero \{[^}]*place-items: center start;[^}]*text-align: left;/);
  assert.match(css, /\n\.hero-inner \{[^}]*margin-left: var\(--edge\);/);
  // badge text and "One spot left" are one size: no separate font-size on the strong
  assert.ok(!/\n\.hero-badge strong \{[^}]*font-size/.test(css));
  // the wall: soft-focus files exist for every column
  for (let n = 1; n <= 5; n += 1) for (const v of ['soft', 'heavy']) for (const ext of ['avif', 'webp']) await access(new URL(`Assets/wall-${n}-${v}.${ext}`, root));
});

test('desktop nav: no bar at the top, logo left, links centred, booking right', async () => {
  const css = await read('styles.css');
  const shell = css.match(/\n\.nav-shell \{[^}]*\}/)[0];
  assert.match(shell, /grid-template-columns: 1fr auto 1fr;/);
  assert.match(shell, /background: transparent;/);
  assert.match(css, /\.nav-shell \.button-nav \{\s*justify-self: end;/);
});

test('Calendly is not loaded up front; script.js loads it on demand', async () => {
  const html = await read('index.html');
  assert.ok(!html.includes('assets.calendly.com/assets/external/widget.js'));
  assert.match(html, /<script src="\/script\.js" defer><\/script>/);
  const js = await read('script.js');
  assert.match(js, /assets\.calendly\.com\/assets\/external\/widget\.js/);
});

test('every image the homepage references exists', async () => {
  const html = await read('index.html');
  const srcs = new Set([...html.matchAll(/(?:src|href|srcset)="\.?\/?(Assets\/[^"]+)"/g)].map((m) => m[1]));
  assert.ok(srcs.size > 10);
  for (const src of srcs) await access(new URL(src, root));
});

test('hero wall: one graded group blur, strong on the left, light through the middle, clear on the right', async () => {
  const js = await read('script.js');
  assert.match(js, /const groupBlur = \(\) =>/);
  assert.match(js, /groupBlur\(\);/);
  assert.match(js, /maskWith\(lightCtx, sw, sh, \[\[0, 1\], \[0\.5, 1\]/);
  assert.match(js, /maskWith\(strongCtx, sw, sh, \[\[0, 1\], \[0\.2, 1\]/);
  assert.match(js, /ctx\.fillStyle = `rgb\(\$\{BG\}\)`;/);
});

test('FAQ chat: questions become chips, answers come from Sanjay, plain FAQ stays for no-JS', async () => {
  const html = await read('index.html');
  assert.match(html, /<div class="faq-grid reveal" id="faq-list" data-faq>/);
  const js = await read('script.js');
  assert.match(js, /panel\.className = "faq-chat"/);
  assert.match(js, /placeholder="Ask anything… like “Is this right for my brand\?”"/);
  assert.match(js, /faqSection\.classList\.add\("has-chat"\)/);
  assert.match(js, /p\.textContent = text;/, 'typed text is never inserted as HTML');
  const css = await read('styles.css');
  assert.match(css, /\.faq-section\.has-chat \.faq-grid,\s*\.faq-section\.has-chat \.faq-more \{\s*display: none;/);
});

test('clean layout: one heading font, fewer CTAs, plain stats, even testimonials, two-column pill FAQ', async () => {
  const html = await read('index.html');
  for (const gone of ['>Book now<', '>Find my architecture<', 'class="proof-cta']) assert.ok(!html.includes(gone), gone);
  const css = await read('styles.css');
  assert.match(css, /\nh2 \{[^}]*font-family: var\(--font-headline\);/);
  assert.match(css, /\.faq-grid \{\s*display: grid;\s*grid-template-columns: repeat\(2, 1fr\);/);
  assert.match(css, /\.faq-item \{[^}]*border-radius: 36px;/);
  assert.match(css, /\.quote-col \{\s*display: contents;/);
  assert.ok(!css.includes('quote-float'));
  assert.match(css, /\.stat \+ \.stat \{\s*border-left/);
});

test('carousel CTA sits right above the stats', async () => {
  const html = await read('index.html');
  const strip = html.indexOf('data-strip');
  const stats = html.indexOf('class="stats-section"');
  const cta = html.indexOf('class="strip-cta');
  assert.ok(strip > 0 && cta > strip && stats > cta);
});

test('body: payback calculator before the offer, product subscribed branch, bigger CTAs, glowing ticks', async () => {
  const html = await read('index.html');
  const calc = html.indexOf('id="calculator"');
  const offer = html.indexOf('id="method"');
  assert.ok(html.indexOf('id="journey"') < calc && calc < offer && offer < html.indexOf('id="how-it-works"'));
  assert.match(html, /<small>Branch<\/small><b>Product subscribed<\/b>/);
  assert.ok(!html.includes('<b>Subscribed</b>'));
  const css = await read('styles.css');
  assert.match(css, /main \.section \.button-primary,\s*\.strip-cta \.button-primary \{\s*min-height: 54px;\s*padding-inline: 48px;/);
  assert.match(css, /\.offer-item:hover \.offer-tick,\s*\.offer-item:focus-within \.offer-tick \{[^}]*box-shadow/);
});

test('animations: no hero streaks, plain carousel, focused day card, reduced motion', async () => {
  const html = await read('index.html');
  assert.ok(!html.includes('hero-streak'));
  assert.ok(!html.includes('scroll-cue'));
  assert.ok(!html.includes('style="--i:'));
  const css = await read('styles.css');
  assert.ok(!css.includes('streak'));
  assert.ok(!css.includes('scroll-cue'));
  assert.ok(!/strip-wave|strip-enter|is-armed|is-waving/.test(css));
  assert.match(css, /\.days-step\.is-focus \.days-card \{[^}]*transform: scale\(1\.06\);/);
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  for (const selector of ['.strip-track', '.days-card']) {
    assert.ok(reduced.includes(selector), selector);
  }
  const js = await read('script.js');
  assert.match(js, /heroInner\.style\.opacity/);
  assert.match(js, /classList\.add\("is-focus"\)/);
  assert.ok(!js.includes('is-grown'));
});

test('phone: hamburger nav, four FAQs with a See more toggle, square stats', async () => {
  for (const page of PAGES) {
    const html = await read(page);
    assert.match(html, /<button class="nav-toggle"[^>]*>\s*<span class="nav-toggle-lines" aria-hidden="true"><span><\/span><span><\/span><span><\/span><\/span>/, page);
  }
  const html = await read('index.html');
  assert.match(html, /<button class="faq-more" type="button" aria-expanded="false" aria-controls="faq-list" data-faq-more>/);
  const css = await read('styles.css');
  const phone = css.slice(css.indexOf('@media (max-width: 540px)'));
  assert.match(css, /\.faq-grid:not\(\.is-expanded\) \.faq-item:nth-child\(n \+ 5\) \{\s*display: none;/);
  assert.match(css, /\.faq-more \{\s*display: flex;/);
  assert.match(html, /data-faq-more>See more<\/button>/);
  assert.match(phone, /\.stat \{\s*aspect-ratio: 1;/);
  const js = await read('script.js');
  assert.match(js, /data-faq-more/);
});

test('email carousel starts right below the hero with no top padding', async () => {
  const css = await read('styles.css');
  assert.match(css, /\.strip-section \{\s*padding: 0;/);
  const html = await read('index.html');
  assert.match(html, /<\/section>\n\n    <section class="strip-section"/);
});

test('memory budget: trimmed wall and carousel, shared card size, no extra hero layers', async () => {
  const html = await read('index.html');
  const wall = html.match(/<canvas class="hero-wall" aria-hidden="true" data-wall data-srcs="([^"]+)" data-atmos="Assets\/hero-atmos" data-sequence="([^"]+)"><\/canvas>/);
  const sequence = wall[2].split(' ');
  assert.deepEqual(sequence, Array.from({ length: 10 }, (_, i) => `Assets/email-${String(i + 1).padStart(2, '0')}`));
  for (const base of sequence) { await access(new URL(`${base}.avif`, root)); await access(new URL(`${base}.webp`, root)); }
  assert.ok(wall, 'hero wall is a canvas');
  const srcs = wall[1].split(' ');
  assert.equal(srcs.length, 5);
  for (const src of [...srcs, 'Assets/hero-atmos']) {
    // AVIF first, WebP fallback: both must exist
    await access(new URL(`${src}.avif`, root));
    await access(new URL(`${src}.webp`, root));
  }
  assert.ok(!html.includes('hero-col') && !html.includes('hero-overlay') && !html.includes('class="hero-atmos'));
  const strip = html.match(/<div class="strip-track">([\s\S]*?)<\/div>/)[1];
  assert.equal((strip.match(/<img /g) || []).length, 15);
  const css = await read('styles.css');
  assert.match(css, /--strip-w: var\(--wall-w\);/);
  assert.equal((css.match(/--strip-w:/g) || []).length, 1);
  assert.match(css, /@keyframes strip-scroll \{[^}]*calc\(-10 \* \(var\(--strip-w\) \+ var\(--strip-gap\)\)\)/);
  assert.ok(!css.includes('light-drift'));
  assert.ok(!css.includes('hero-col') && !css.includes('wall-scroll'));
  const js = await read('script.js');
  assert.match(js, /data-wall/);
  assert.match(js, /prefersReducedMotion && !heroIdle/);
});

test('founder profiles are linked as the same person, with short links and no dead icons', async () => {
  const IG = 'https://www.instagram.com/jayjay.presage/';
  const LI = 'https://www.linkedin.com/in/sanjaytamang00/';
  for (const page of PAGES) {
    const html = await read(page);
    assert.ok(html.includes(`<a href="${LI}" aria-label="Sanjay Tamang on LinkedIn" data-social="linkedin" rel="me noopener" target="_blank">`), page);
    assert.ok(html.includes(`<a href="${IG}" aria-label="Jay Jay (Sanjay Tamang) on Instagram" data-social="instagram" rel="me noopener" target="_blank">`), page);
    assert.ok(!html.includes('presage.retention'), `${page} still links the old Instagram`);
    assert.ok(!html.includes('href="#"'), `${page} has a dead link`);
    assert.ok(html.includes('founded by <a href="/sanjay">Sanjay Tamang</a>'), `${page} footer names the founder`);
    // only the founder's own profiles are ever claimed, never anything else
    for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      for (const m of block[1].matchAll(/"sameAs": (\[[^\]]*\])/g)) assert.deepEqual(JSON.parse(m[1]), [LI, IG], page);
    }
  }
  const html = await read('sanjay.html');
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.equal(graph.find((n) => n['@type'] === 'ProfilePage').mainEntity['@id'], 'https://www.presageretention.com/#founder');
  const person = graph.find((n) => n['@type'] === 'Person');
  assert.equal(person.name, 'Sanjay Tamang');
  assert.ok(person.alternateName.includes('Jay Jay'));
  assert.ok(person.knowsAbout.includes('On-brand email marketing'));
  assert.match(html, /<h1>Sanjay Tamang<\/h1>/);
  const { redirects } = JSON.parse(await read('vercel.json'));
  const to = Object.fromEntries(redirects.map((r) => [r.source, r.destination]));
  assert.equal(to['/ig'], IG);
  assert.equal(to['/in'], LI);
  assert.equal(to['/founder'], '/sanjay');
  assert.ok(redirects.every((r) => r.permanent === false));
});

test('pages prefetch internal links on hover so navigation feels instant', async () => {
  for (const page of PAGES) {
    const rules = (await read(page)).match(/<script type="speculationrules">([\s\S]*?)<\/script>/);
    assert.ok(rules, page);
    const json = JSON.parse(rules[1]);
    // prefetch only: prerendering would run analytics for pages nobody opened
    assert.ok(json.prefetch && !json.prerender, page);
  }
});

test('no business location is revealed anywhere on the site', async () => {
  // every text file in the repo, whatever folder it is in: pages, blog, tools and these tests
  const files = (await readdir(root, { recursive: true }))
    .filter((f) => /\.(html|md|txt|xml|json|js|mjs|css|py)$/.test(f) && !/(^|\/)(node_modules|\.git)\//.test(f));
  assert.ok(files.includes('blog/index.html') && files.includes('tests/site.test.js'));
  // place names and dialling codes are kept out of this file too, so they are matched by hash
  const { createHash } = await import('node:crypto');
  const placeHashes = new Set(['cb95e0b07c07', 'a23e9cdda7a3', 'a30e5a3cd2e2']);
  const structured = /addressLocality|addressCountry|streetAddress|postalCode|"geo"|latitude|longitude/i;
  for (const f of files) {
    const text = await read(f);
    if (f !== 'tests/site.test.js') assert.ok(!structured.test(text), `${f} carries address or geo data`);
    const lower = text.toLowerCase();
    const pieces = new Set(lower.match(/\+\d{3}/g) || []);
    // every 5 and 9 letter stretch, so a name inside a longer word is caught as well
    for (const run of lower.match(/[a-z]{5,}/g) || []) {
      for (const size of [5, 9]) for (let i = 0; i + size <= run.length; i += 1) pieces.add(run.slice(i, i + size));
    }
    for (const piece of pieces) {
      assert.ok(!placeHashes.has(createHash('sha256').update(piece).digest('hex').slice(0, 12)), `${f} mentions a location`);
    }
  }
  // images carry no location metadata either
  const og = await readFile(new URL('Assets/og-image.jpg', root));
  assert.ok(!og.includes('GPS') && !og.includes('Exif'), 'og-image has no EXIF');
});

test('about page gives answer engines a complete, location-free description', async () => {
  const html = await read('about.html');
  assert.match(html, /<h1>About Presage Retention<\/h1>/);
  const facts = [...html.matchAll(/<dt>([^<]+)<\/dt>/g)].map((m) => m[1]);
  for (const f of ['What it is', 'What it builds', 'Platforms', 'Who it works with', 'How it works', 'Who does the work']) assert.ok(facts.includes(f), f);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.equal(graph.find((n) => n['@type'] === 'AboutPage').mainEntity['@id'], 'https://www.presageretention.com/#business');
  assert.equal(graph.find((n) => n['@type'] === 'ProfessionalService').areaServed, 'Worldwide');
  assert.match(await read('llms.txt'), /## Presage Retention at a glance/);
});

test('homepage defers the carousel and loads only the hero columns it shows', async () => {
  const html = await read('index.html');
  const strip = html.match(/<div class="strip-track">([\s\S]*?)<\/div>/)[1];
  assert.equal((strip.match(/ data-src="Assets\/email-\d\d\.webp"/g) || []).length, 15);
  assert.equal((strip.match(/<source data-srcset="Assets\/email-\d\d\.avif"/g) || []).length, 15);
  assert.ok(!/<img src="Assets\/email-/.test(strip), 'no carousel image is fetched with the first load');
  const js = await read('script.js');
  assert.match(js, /ensureImages\(cols\)/);
  assert.match(js, /requestIdleCallback/);
});

test('Calendly shows by itself, with no pop-up or button in front; phones do not load it from scrolling past', async () => {
  for (const page of ['index.html', 'work-with-us.html']) {
    const html = await read(page);
    assert.ok(!html.includes('data-calendar-gate'), page);
    assert.ok(!html.includes('Show available times'), page);
    assert.match(html, /<div class="calendly-inline-widget"(?: data-calendar-auto)? data-url=/, page);
    assert.ok(!/<script[^>]+calendly/i.test(html), 'Calendly is not part of the first load: ' + page);
  }
  // Only the booking page loads the calendar by itself on a phone.
  assert.ok(!(await read('index.html')).includes('data-calendar-auto'));
  assert.ok((await read('work-with-us.html')).includes('data-calendar-auto'));
  const js = await read('script.js');
  assert.match(js, /calendarWatch\.observe\(inlineCalendly\)/);
  assert.match(js, /rootMargin: "400px 0px"/);
  assert.match(js, /const touchScreen = window\.matchMedia\("\(hover: none\), \(max-width: 900px\)"\)\.matches;/);
  // phones: no gate to tap; it loads after the calendar has stayed on screen
  assert.match(js, /calendarStay\.observe\(inlineCalendly\)/);
  assert.match(js, /\}, 900\);\s*\}, \{ threshold: 0\.35 \}\);/);
  // nothing opens in front of the calendar: booking buttons are plain links
  const css = await read('styles.css');
  for (const text of [js, css, await read('index.html')]) {
    assert.ok(!/booking-modal|data-booking-modal|calendar-gate|has-modal|Connected with Sanjay/.test(text));
  }
  for (const page of PAGES) {
    const html = await read(page);
    for (const [, href] of html.matchAll(/<a class="[^"]*js-cta[^"]*" href="([^"]+)"/g)) assert.equal(href, '/work-with-us', page);
  }
  assert.ok(!/addEventListener\("touchstart", warm/.test(js), 'no touch-triggered calendar');
});

test('phones: the hero keeps one height and a light canvas', async () => {
  const css = await read('styles.css');
  const hero = css.match(/\n\.hero \{[^}]*\}/)[0];
  assert.match(hero, /min-height: 100vh;\s*min-height: 100svh;/);
  assert.ok(!/:\s*100dvh/.test(hero), 'dvh resizes the hero whenever the iOS toolbar moves');
  const js = await read('script.js');
  assert.match(js, /if \(cols <= 2\) scale = Math\.min\(scale, 0\.5\);/);
  assert.match(js, /if \(cols <= 2 && last && now - last < 30\)/);
  assert.match(js, /window\.innerWidth === lastWidth/);
});

test('hero headline: Stack Sans Headline, thinnest weight, normal case', async () => {
  const css = await read('styles.css');
  assert.match(css, /@font-face \{\s*font-family: "Stack Sans Headline";[^}]*font-weight: 200 700;[^}]*src: url\("Assets\/fonts\/stack-sans-headline\.woff2"\)/);
  const rule = css.match(/\n\.hero-title \{[^}]*\}/)[0];
  assert.match(rule, /font-family: var\(--font-headline\);/);
  assert.match(rule, /font-weight: 200;/);
  assert.ok(!rule.includes('uppercase'), 'not all caps');
  await access(new URL('Assets/fonts/stack-sans-headline.woff2', root));
  assert.match(await read('index.html'), /<link rel="preload" href="\/Assets\/fonts\/stack-sans-headline\.woff2" as="font"/);
});

test('every page loads cookieless Vercel Web Analytics, and the privacy page says so', async () => {
  for (const page of PAGES) {
    const html = await read(page);
    assert.equal(html.match(/<script src="\/_vercel\/insights\/script\.js" defer><\/script>/g)?.length, 1, `${page} loads analytics once`);
    assert.ok(html.indexOf('_vercel/insights') < html.indexOf('</head>'), `${page} loads analytics in the head`);
  }
  for (const file of ['privacy.html', 'privacy.md']) {
    assert.match(await read(file), /anonymous page views with Vercel Web Analytics, which sets no cookies/);
  }
});

test('phone menu: Book a call spans the open panel instead of spilling off the left', async () => {
  const css = await read('styles.css');
  const rule = css.match(/\.site-header\.is-open \.button-nav \{([^}]*)\}/)[1];
  assert.match(rule, /justify-self: stretch;/);
  assert.match(rule, /width: auto;/);
  assert.match(rule, /margin-right: -66px;/);
  assert.ok(!rule.includes('calc(100% + 66px)'));
});

test('case studies: three tall brand cards right below the stats, black and white with a dark green tint until hover', async () => {
  const html = await read('index.html');
  const stats = html.indexOf('class="stats-section"');
  const cases = html.indexOf('id="case-studies"');
  const days = html.indexOf('id="first-60-days"');
  assert.ok(stats > 0 && cases > stats && days > cases, 'case studies sit between the stats and the first 60 days');
  const section = html.slice(cases, days);
  const cards = [...section.matchAll(/<article class="case-card reveal" style="--case-logo-h: \d+px" data-case>/g)];
  assert.equal(cards.length, 3);
  for (const brand of ['Galartsy', 'Superfoods Company', 'Calypsa']) assert.ok(section.includes(`<h3>${brand}</h3>`), brand);
  for (const logo of ['galartsy', 'superfoods', 'calypsa']) {
    assert.ok(section.includes(`src="Assets/logos/${logo}.webp"`), logo);
    await access(new URL(`Assets/logos/${logo}.webp`, root));
  }
  // logo top centre on the dark photo (gone on hover); the chip sits right above the name
  for (const card of section.split('<article').slice(1)) {
    const body = card.slice(card.indexOf('<div class="case-body">'));
    assert.ok(card.indexOf('class="case-logo"') < card.indexOf('<div class="case-body">'), 'logo sits outside the text block');
    assert.match(body, /<span class="case-chip">Case study<\/span>\n\s*<h3>/);
  }
  // each brand shows its own photo
  for (const [brand, slug] of [['Galartsy', 'galartsy'], ['Superfoods Company', 'superfoods'], ['Calypsa', 'calypsa']]) {
    const card = section.split('<article').find((a) => a.includes(`<h3>${brand}</h3>`));
    assert.ok(card.includes(`src="Assets/cases/${slug}.webp"`) && card.includes(`srcset="Assets/cases/${slug}.avif"`), brand);
    await access(new URL(`Assets/cases/${slug}.webp`, root));
  }
  // photos stay off the first load
  for (const img of section.matchAll(/<img [^>]*>/g)) assert.match(img[0], /loading="lazy"/);
  const css = await read('styles.css');
  assert.match(css, /\.case-media img \{[^}]*filter: grayscale\(1\) brightness\(0\.34\)/);
  assert.match(css, /\.case-card:hover \.case-media img,\n\.case-card\.is-lit \.case-media img \{\n  filter: none;\n  transform: scale\(1\.06\);/);
  assert.match(css, /\.case-card::before \{[^}]*background: #2f4430;[^}]*mix-blend-mode: color;/, 'dark brand-green tint');
  assert.match(css, /\.case-card:hover::before,\n\.case-card\.is-lit::before \{\n  opacity: 0;/, 'tint clears on hover');
  assert.match(await read('script.js'), /matchMedia\("\(hover: none\)"\)/);
});

test('case cards: logo top centre on the dark photo, hidden once the colour returns', async () => {
  const css = await read('styles.css');
  const logo = css.match(/\n\.case-logo \{([^}]*)\}/)[1];
  assert.match(logo, /position: absolute;/);
  assert.match(logo, /left: 50%;/);
  assert.match(logo, /transform: translateX\(-50%\);/);
  assert.match(css, /\.case-card:hover \.case-logo,\n\.case-card\.is-lit \.case-logo \{\n  opacity: 0;/);
});

test('home: a booking CTA closes the 60 days section and the payback calculator', async () => {
  const html = await read('index.html');
  for (const [id, cls] of [['first-60-days', 'days-cta'], ['calculator', 'calc-cta']]) {
    const start = html.indexOf(`id="${id}"`);
    const section = html.slice(start, html.indexOf('</section>', start));
    assert.match(section, new RegExp(`<div class="${cls} reveal">\\s*<a class="button button-primary js-cta" href="/work-with-us">`), id);
  }
  const css = await read('styles.css');
  assert.match(css, /\.days-cta,\s*\.calc-cta \{\s*margin-top/);
});

// ---- journey map, services grid, page order and footer ----

const journeyBlock = (html) => html.match(/<div class="journey" data-journey>[\s\S]*?<\/ol>\s*<\/div>/)[0];

test('journey map: same generated map on home and process, every step a button with its email sequence', async () => {
  const home = await read('index.html');
  const process = await read('process.html');
  assert.equal(journeyBlock(home), journeyBlock(process), 'run npm run journey');
  const map = journeyBlock(home);
  const nodes = [...map.matchAll(/<li class="journey-node[^"]*" data-node="([^"]+)"( data-to="([^"]+)")?[^>]*>([\s\S]*?)<\/div><\/li>/g)];
  assert.equal(nodes.length, 15);
  const keys = nodes.map((n) => n[1]);
  assert.equal(new Set(keys).size, 15);
  for (const [, key, , to, body] of nodes) {
    for (const target of (to || '').split(' ').filter(Boolean)) assert.ok(keys.includes(target), `${key} leads to ${target}`);
    // a plain pill: dot, kind and name, nothing else
    assert.match(body, /^<button class="journey-trigger" type="button" aria-expanded="false"><span class="journey-dot" aria-hidden="true"><\/span><span><small>[^<]+<\/small><b>[^<]+<\/b><\/span><\/button>/, key);
    assert.match(body, /<div class="journey-detail" data-note="[^"]+" hidden><p><b>Starts when<\/b> [^<]+<\/p><(ol|ul)>(<li><b>[^<]+<\/b> [^<]+<\/li>){3,5}<\/\1><p>[^<]+<\/p>$/, key);
    assert.ok(!/[\u2013\u2014]/.test(body), `${key} has no dashes`);
  }
  // the subscription branch has its own flows, like the other two
  for (const label of ['Subscriber welcome', 'Renewal and payment recovery', 'Skip, pause and cancel save', 'Welcome nurture', 'Post-purchase', 'Win-back', 'Campaigns']) assert.ok(map.includes(`<b>${label}</b>`), label);
  // the process page opens with the map
  assert.ok(process.indexOf('id="journey"') > 0 && process.indexOf('id="journey"') < process.indexOf('id="first-60-days"'));
  // and its text twin carries the same steps
  const md = await read('process.md');
  const full = await read('llms-full.txt');
  for (const text of [md, full]) {
    assert.ok(text.indexOf('## It starts with the architecture.') < text.indexOf('## Your first 60 days\n'));
    assert.equal(text.match(/^### .+ \((entry|branch|flow|2 flows|destination), .+\)$/gm).length, 15);
  }
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.scripts.journey, 'python3 tools/journey.py');
});

test('journey details: a hover card on desktop, on the process page only', async () => {
  const js = await read('script.js');
  assert.match(js, /pop\.className = "journey-pop";/);
  assert.match(js, /window\.matchMedia\("\(hover: none\), \(max-width: 760px\)"\)/);
  assert.match(js, /event\.key === "Escape"\) closeDetail\(\)/);
  assert.match(js, /setAttribute\("aria-expanded", "true"\)/);
  const css = await read('styles.css');
  assert.match(css, /\.journey-pop\.is-sheet \{[^}]*position: fixed;[^}]*pointer-events: auto;/);
  assert.match(css, /\.journey-pop \{[^}]*pointer-events: none;/);
  // quiet hover: a small card that only fades, and cards that do not lift
  assert.match(css, /\.journey-pop \{[^}]*width: min\(290px,[^}]*transition: opacity 140ms ease;\s*\}/);
  assert.ok(!/\.service-card:hover \{[^}]*transform/.test(css));
  assert.ok(!css.includes('journey-more'));
  assert.match(css, /\.journey-trigger:focus-visible \{[^}]*outline: 2px solid var\(--pill\)/);
  // only the process page offers details, and only on a desktop
  assert.match(js, /journey\.closest\("\[data-journey-details\]"\)\) && !sheet\.matches/);
  const processPage = await read('process.html');
  assert.ok(processPage.includes('id="journey" aria-labelledby="journey-title" data-journey-details>'));
  assert.ok(processPage.includes('<p class="journey-hint">Hover a step to see what it sends and when.</p>'));
  const homePage = await read('index.html');
  assert.ok(!homePage.includes('data-journey-details') && !homePage.includes('journey-hint'));
});

test('home ends with booking, then reviews, then the blog', async () => {
  const html = await read('index.html');
  const at = (id) => html.indexOf(`id="${id}"`);
  assert.ok(at('faqs') > 0 && at('faqs') < at('booking') && at('booking') < at('results') && at('results') < at('blog') && at('blog') < html.indexOf('</main>'));
});

test('services: nine blocks, three by three, at the top of the page', async () => {
  const html = await read('services.html');
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  const cards = [...main.matchAll(/<article class="service-card reveal">\s*<span class="service-num" aria-hidden="true">(\d\d)<\/span>\s*<h3>([^<]+)<\/h3>\s*<p>[\s\S]+?<\/p>\s*<\/article>/g)];
  assert.deepEqual(cards.map((c) => c[1]), ['01', '02', '03', '04', '05', '06', '07', '08', '09']);
  assert.deepEqual(cards.map((c) => c[2]), [
    'Retention strategy and margin protection', 'Subscription strategy and funnel', 'Customer flow architecture and automation',
    'Monthly on-brand campaigns', 'Strategy, design and Klaviyo build', 'Email and retention audits',
    'Segmentation and deliverability', 'Reporting and updates', 'SMS alongside email',
  ]);
  // first section after the intro, and the old journey list is gone
  assert.ok(main.indexOf('</header>') < main.indexOf('services-section') && main.indexOf('services-section') < main.indexOf('id="how-title"'));
  assert.equal(main.match(/<section /g).length, 4);
  assert.ok(!html.includes('The customer journey we build') && !html.includes('pill-list'));
  const css = await read('styles.css');
  assert.match(css, /\.service-grid \{\s*display: grid;\s*grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);/);
  // structured data and the text twin list the same nine
  const md = await read('services.md');
  for (const [, , title] of cards) {
    assert.ok(html.includes(`"itemOffered": {"@type": "Service", "name": "${title}"}`), title);
    assert.ok(md.includes(`### ${title}\n`), title);
  }
  assert.ok(!md.includes('The customer journey we build'));
});

test('footer: four separated link groups, Security & data protection, same on every page', async () => {
  const footerOf = (html) => html.slice(html.indexOf('<footer class="site-footer">'), html.indexOf('</footer>')).replace(/<a class="footer-wordmark"[\s\S]*?<\/a>/, '').replaceAll('./Assets/', '/Assets/');
  const first = footerOf(await read('index.html'));
  assert.deepEqual([...first.matchAll(/<p class="footer-label"[^>]*>([^<]+)<\/p>/g)].map((m) => m[1]), ['Studio', 'Explore', 'Trust', 'Connect']);
  assert.ok(first.includes('<a href="/security">Security &amp; data protection</a>'));
  assert.ok(!first.includes('>Security</a>'));
  assert.ok(first.indexOf('class="footer-top"') < first.indexOf('class="footer-bottom"'));
  for (const page of PAGES) assert.equal(footerOf(await read(page)), first, page);
  const css = await read('styles.css');
  assert.match(css, /\.footer-col \{[^}]*border-left: 1px solid/);
  assert.match(css, /\.footer-inner \{\s*width: var\(--wide\);/);
  // group titles in the plain body font, grey
  assert.match(css, /\.footer-label \{[^}]*color: #6f6f6f;\s*font-family: var\(--font-body\);/);
});
