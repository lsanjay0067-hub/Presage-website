import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const PAGES = ['index.html', 'privacy.html', 'terms.html', '404.html'];

test('every page links the dark search icons, and the files exist', async () => {
  for (const page of PAGES) {
    const html = await read(page);
    for (const href of ['/favicon.ico', '/Assets/icon-96.png', '/Assets/icon-192.png', '/Assets/apple-touch-icon.png']) {
      assert.ok(html.includes(`href="${href}"`), `${page} links ${href}`);
      await access(new URL(href.slice(1), root));
    }
  }
});

test('nav and footer use the Process and System labels', async () => {
  for (const page of PAGES) {
    const html = await read(page);
    assert.ok(!html.includes('>The method</a>'), page);
    assert.ok(!html.includes('>How it works</a>'), page);
    assert.equal((html.match(/>Process<\/a>/g) || []).length, 2, page);
    assert.equal((html.match(/>System<\/a>/g) || []).length, 2, page);
  }
});

test('footer closes with the oversized wordmark below the legal row', async () => {
  for (const page of PAGES) {
    const html = await read(page);
    const bottom = html.indexOf('class="footer-bottom"');
    const wordmark = html.indexOf('class="footer-wordmark"');
    assert.ok(bottom > 0 && wordmark > bottom, page);
  }
});

test('homepage has eight FAQs mirrored in FAQPage structured data', async () => {
  const html = await read('index.html');
  const questions = [...html.matchAll(/<button class="faq-question"[^>]*>\s*<span[^>]*><\/span>\s*<span>([^<]+)<\/span>/g)].map((m) => m[1]);
  assert.equal(questions.length, 8);
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const faq = blocks.find((b) => b['@type'] === 'FAQPage');
  assert.ok(faq, 'FAQPage JSON-LD present');
  const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&');
  assert.deepEqual(faq.mainEntity.map((q) => q.name), questions.map(decode));
});

test('hero: headline, normal-case note, and partner logos under it', async () => {
  const html = await read('index.html');
  assert.match(html, /<h1[^>]*><span>Product into rituals<\/span>/);
  const note = html.indexOf('class="hero-note');
  const partners = html.indexOf('class="hero-partners');
  assert.ok(note > 0 && partners > note);
  assert.ok(!html.includes('class="platforms'));
  const css = await read('styles.css');
  const noteRule = css.match(/\.hero-note \{[^}]*\}/)[0];
  assert.ok(!noteRule.includes('uppercase'));
});

test('Calendly is not loaded up front; script.js loads it on demand', async () => {
  const html = await read('index.html');
  assert.ok(!html.includes('assets.calendly.com/assets/external/widget.js'));
  assert.match(html, /<script src="script\.js" defer><\/script>/);
  const js = await read('script.js');
  assert.match(js, /assets\.calendly\.com\/assets\/external\/widget\.js/);
});

test('every image the homepage references exists', async () => {
  const html = await read('index.html');
  const srcs = new Set([...html.matchAll(/(?:src|href|srcset)="\.?\/?(Assets\/[^"]+)"/g)].map((m) => m[1]));
  assert.ok(srcs.size > 10);
  for (const src of srcs) await access(new URL(src, root));
});

test('stats sit between the email carousel and its CTA', async () => {
  const html = await read('index.html');
  const strip = html.indexOf('data-strip');
  const stats = html.indexOf('class="stats-section"');
  const cta = html.indexOf('class="strip-cta');
  assert.ok(strip > 0 && stats > strip && cta > stats);
});

test('animations: no hero streaks, plain carousel, growing day cards, reduced motion', async () => {
  const html = await read('index.html');
  assert.ok(!html.includes('hero-streak'));
  assert.ok(!html.includes('scroll-cue'));
  assert.ok(!html.includes('style="--i:'));
  const css = await read('styles.css');
  assert.ok(!css.includes('streak'));
  assert.ok(!css.includes('scroll-cue'));
  assert.ok(!/strip-wave|strip-enter|is-armed|is-waving/.test(css));
  assert.match(css, /\.days-step\.is-grown \.days-card \{\s*transform: scale\(1\);/);
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  for (const selector of ['.strip-track', '.days-card']) {
    assert.ok(reduced.includes(selector), selector);
  }
  const js = await read('script.js');
  assert.match(js, /heroInner\.style\.opacity/);
  assert.match(js, /is-grown/);
});

test('phone: hamburger nav, three FAQs with a toggle, square stats', async () => {
  for (const page of PAGES) {
    const html = await read(page);
    assert.match(html, /<button class="nav-toggle"[^>]*>\s*<span class="nav-toggle-lines" aria-hidden="true"><span><\/span><span><\/span><span><\/span><\/span>/, page);
  }
  const html = await read('index.html');
  assert.match(html, /<button class="faq-more" type="button" aria-expanded="false" aria-controls="faq-list" data-faq-more>/);
  const css = await read('styles.css');
  const phone = css.slice(css.indexOf('@media (max-width: 540px)'));
  assert.match(phone, /\.faq-grid:not\(\.is-expanded\) \.faq-item:nth-child\(n \+ 4\) \{\s*display: none;/);
  assert.match(phone, /\.stat \{\s*aspect-ratio: 1;/);
  const js = await read('script.js');
  assert.match(js, /data-faq-more/);
});

test('email carousel starts right below the hero with no top padding', async () => {
  const css = await read('styles.css');
  assert.match(css, /\.strip-section \{\s*padding: 0 0 clamp\(56px, 7vw, 88px\);/);
  const html = await read('index.html');
  assert.match(html, /<\/section>\n\n    <section class="strip-section"/);
});

test('memory budget: trimmed wall and carousel, shared card size, no extra hero layers', async () => {
  const html = await read('index.html');
  const wall = html.match(/<canvas class="hero-wall" aria-hidden="true" data-wall data-srcs="([^"]+)" data-atmos="Assets\/hero-atmos"><\/canvas>/);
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

test('LinkedIn icon links to the founder profile on every page', async () => {
  for (const page of PAGES) {
    const html = await read(page);
    assert.match(html, /<a href="https:\/\/www\.linkedin\.com\/in\/sanjaytamang00\/" aria-label="[^"]*LinkedIn" data-social="linkedin" rel="noopener" target="_blank">/, page);
  }
});
