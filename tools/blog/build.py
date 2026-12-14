"""Builds the Presage blog and keeps the files that list it in step.

Run from anywhere:  python3 tools/blog/build.py   (or: npm run build)

It writes blog/ (index, one page per post, Markdown mirrors, RSS feed), the blog
entries in sitemap.xml, and the Blog section of llms.txt and llms-full.txt. Run
it after adding or editing a post and after changing the shared footer (it is
copied from services.html). `npm test` checks the result.

To add a post: add an entry to one of the posts_*.py files and run this script.
The tools/ folder is not deployed (see .vercelignore).
"""
import html, json, re, sys, datetime
from pathlib import Path
from posts_retention import POSTS as P1
from posts_klaviyo import POSTS as P2
from posts_subscriptions import POSTS as P3

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2]
SITE = "https://www.presageretention.com"
POSTS = P1 + P2 + P3
for _p in POSTS:
    _p.setdefault("updated", _p["date"])
LATEST = max(p["updated"] for p in POSTS)

CATEGORIES = [
    ("Retention", "retention", "How repeat purchases actually grow: the numbers, the timing and the brand behind them."),
    ("Klaviyo", "klaviyo", "Practical Klaviyo guides: flows, segments, deliverability and keeping your bill honest."),
    ("Subscriptions", "subscriptions", "Subscription retention on Shopify with Loop Subscriptions and Klaviyo."),
]
BY_SLUG = {p["slug"]: p for p in POSTS}

def esc(s):
    return html.escape(s, quote=True)

def inline(text):
    """Inline Markdown -> HTML: links, bold, italics, code."""
    out = esc(text)
    out = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", lambda m: link(m.group(1), m.group(2)), out)
    out = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", out)
    out = re.sub(r"(?<![*\w])\*([^*]+)\*(?![*\w])", r"<em>\1</em>", out)
    out = re.sub(r"`([^`]+)`", r"<code>\1</code>", out)
    return out

def link(label, href):
    if href.startswith("/"):
        cta = ' class="js-cta"' if href == "/work-with-us" else ""
        return f'<a{cta} href="{href}">{label}</a>'
    return f'<a href="{href}" target="_blank" rel="noopener">{label}</a>'

def slugify(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")

def render(md):
    """Block Markdown -> HTML. Supports ##, ###, paragraphs, - lists, 1. lists and > notes."""
    out, lines, i = [], md.strip().split("\n"), 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
        elif line.startswith("### "):
            out.append(f"<h3>{inline(line[4:])}</h3>"); i += 1
        elif line.startswith("## "):
            out.append(f'<h2 id="{slugify(line[3:])}">{inline(line[3:])}</h2>'); i += 1
        elif line.startswith("- "):
            items = []
            while i < len(lines) and lines[i].startswith("- "):
                items.append(f"  <li>{inline(lines[i][2:])}</li>"); i += 1
            out.append("<ul>\n" + "\n".join(items) + "\n</ul>")
        elif re.match(r"\d+\. ", line):
            items = []
            while i < len(lines) and re.match(r"\d+\. ", lines[i]):
                items.append(f"  <li>{inline(re.sub(r'^\d+\. ', '', lines[i]))}</li>"); i += 1
            out.append("<ol>\n" + "\n".join(items) + "\n</ol>")
        elif line.startswith("> "):
            quote = []
            while i < len(lines) and lines[i].startswith("> "):
                quote.append(lines[i][2:]); i += 1
            out.append(f'<p class="post-note">{inline(" ".join(quote))}</p>')
        else:
            para = []
            while i < len(lines) and lines[i].strip() and not re.match(r"(## |### |- |> |\d+\. )", lines[i]):
                para.append(lines[i]); i += 1
            out.append(f"<p>{inline(' '.join(para))}</p>")
    return "\n".join(out)

def absolute(md):
    return re.sub(r"\]\((/[^)]*)\)", lambda m: f"]({SITE}{m.group(1)})", md)

def words(post):
    text = " ".join([post["body"], " ".join(post["takeaways"]), " ".join(q + " " + a for q, a in post["faq"])])
    return len(re.findall(r"[A-Za-z0-9$%']+", text))

def pretty(date):
    d = datetime.date.fromisoformat(date)
    return f"{d.strftime('%B')} {d.day}, {d.year}"

NAV = """  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header" data-header>
    <button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="primary-nav" data-nav-toggle>
      <span class="nav-toggle-lines" aria-hidden="true"><span></span><span></span><span></span></span>
    </button>
    <nav class="nav-shell" id="primary-nav" aria-label="Primary navigation">
      <a class="brand" href="/#top" aria-label="Presage home">
        <img src="/Assets/Logo.png" alt="Presage" width="340" height="91">
      </a>
      <div class="nav-links">
        <a href="/process">Process</a>
        <a href="/services">Services</a>
        <a href="/#results">Results</a>
        <a href="/blog">Blog</a>
        <a href="/#faqs">FAQ</a>
      </div>
      <a class="button button-nav js-cta" href="/work-with-us">Book a call</a>
    </nav>
  </header>
"""

def footer():
    page = (ROOT / "services.html").read_text()
    foot = page[page.index("  <footer class=\"site-footer\">"):page.index("</footer>") + len("</footer>")] + "\n\n"
    return foot.replace('src="./Assets/', 'src="/Assets/')

def head(title, desc, path, og_type, graph, extra=""):
    url = f"{SITE}{path}"
    t, d = esc(title), esc(desc)
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#090f15">
  <title>{t}</title>
  <meta name="description" content="{d}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="twitter:title" content="{t}">
  <meta name="twitter:description" content="{d}">
  <meta name="twitter:image" content="{SITE}/Assets/og-image.jpg">
  <meta name="twitter:image:alt" content="Presage Retention: on-brand email marketing for ecommerce brands">
  <link rel="alternate" hreflang="en" href="{url}">
  <link rel="alternate" hreflang="x-default" href="{url}">
  <meta name="author" content="Sanjay Tamang, Presage Retention">
  <link rel="canonical" href="{url}">
  <link rel="alternate" type="text/markdown" href="{path if path != '/blog' else '/blog/index'}.md" title="Markdown version">
  <link rel="alternate" type="application/rss+xml" href="/blog/feed.xml" title="Presage Retention blog">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" type="image/png" sizes="96x96" href="/Assets/icon-96.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/Assets/icon-192.png">
  <link rel="apple-touch-icon" href="/Assets/apple-touch-icon.png">
  <meta property="og:type" content="{og_type}">
  <meta property="og:locale" content="en_US">
  <meta property="og:site_name" content="Presage Retention">
  <meta property="og:url" content="{url}">
  <meta property="og:title" content="{t}">
  <meta property="og:description" content="{d}">
  <meta property="og:image" content="{SITE}/Assets/og-image.jpg">
  <meta property="og:image:alt" content="Presage Retention: on-brand email marketing for ecommerce brands">
{extra}  <meta name="twitter:card" content="summary_large_image">
  <link rel="preload" href="/Assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/Assets/fonts/average-sans.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css">
  <script type="application/ld+json">
  {json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False)}
  </script>
  <script src="/_vercel/insights/script.js" defer></script>
  <script type="speculationrules">{{"prefetch": [{{"where": {{"and": [{{"href_matches": "/*"}}, {{"not": {{"href_matches": ["/_vercel/*", "/*.md", "/*.txt", "/*.xml"]}}}}]}}, "eagerness": "moderate"}}]}}</script>
</head>
<body>
"""

def card(post, level="h3"):
    return f"""          <article class="post-card">
            <p class="post-card-tag">{esc(post['category'])}</p>
            <{level}><a href="/blog/{post['slug']}">{esc(post['title'])}</a></{level}>
            <p>{esc(post['description'])}</p>
            <p class="post-card-meta">{post['minutes']} min read</p>
          </article>"""

def crumbs(items):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": name, "item": f"{SITE}{path}"} for i, (name, path) in enumerate(items)]}

def build_post(post):
    path = f"/blog/{post['slug']}"
    url = f"{SITE}{path}"
    title = f"{post['seo_title']} | Presage Retention"
    assert len(title) <= 65, (post["slug"], len(title))
    assert 70 <= len(post["description"]) <= 160, (post["slug"], len(post["description"]))
    assert "—" not in post["body"] and "–" not in post["body"], post["slug"]
    graph = [
        {"@type": "BlogPosting", "@id": f"{url}#article", "headline": post["title"], "description": post["description"],
         "url": url, "mainEntityOfPage": {"@type": "WebPage", "@id": f"{url}#webpage"},
         "datePublished": post["date"], "dateModified": post["updated"], "inLanguage": "en",
         "articleSection": post["category"], "keywords": post["keywords"], "wordCount": words(post),
         "image": f"{SITE}/Assets/og-image.jpg",
         "author": {"@type": "Person", "@id": f"{SITE}/#founder", "name": "Sanjay Tamang", "url": f"{SITE}/sanjay"},
         "publisher": {"@id": f"{SITE}/#business"},
         "isPartOf": {"@type": "Blog", "@id": f"{SITE}/blog#blog", "name": "Presage Retention blog"}},
        {"@type": "WebPage", "@id": f"{url}#webpage", "url": url, "name": title, "description": post["description"],
         "isPartOf": {"@type": "WebSite", "@id": f"{SITE}/#website", "name": "Presage Retention", "url": f"{SITE}/"},
         "about": {"@id": f"{SITE}/#business"}, "dateModified": post["updated"], "inLanguage": "en"},
        crumbs([("Presage Retention", "/"), ("Blog", "/blog"), (post["title"], path)]),
        {"@type": "FAQPage", "@id": f"{url}#faq", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", a).replace("**", "")}}
            for q, a in post["faq"]]},
    ]
    extra = (f'  <meta property="article:published_time" content="{post["date"]}">\n'
             f'  <meta property="article:modified_time" content="{post["updated"]}">\n'
             f'  <meta property="article:author" content="{SITE}/sanjay">\n'
             f'  <meta property="article:section" content="{esc(post["category"])}">\n')
    takeaways = "\n".join(f"          <li>{inline(t)}</li>" for t in post["takeaways"])
    faq = "\n".join(f"        <h3>{esc(q)}</h3>\n        <p>{inline(a)}</p>" for q, a in post["faq"])
    related = "\n".join(card(BY_SLUG[s]) for s in post["related"])
    cat_slug = next(s for n, s, _ in CATEGORIES if n == post["category"])
    page = head(title, post["description"], path, "article", graph, extra) + NAV + f"""
  <main class="page" id="main">
    <article class="post">
      <header class="page-intro content-column post-intro">
        <p class="post-crumbs"><a href="/blog">Blog</a> <span aria-hidden="true">/</span> <a href="/blog#{cat_slug}">{esc(post['category'])}</a></p>
        <h1>{esc(post['title'])}</h1>
        <p class="section-lede">{esc(post['dek'])}</p>
        <p class="post-meta">By <a href="/sanjay" rel="author">Sanjay Tamang</a> <span aria-hidden="true">·</span> <time datetime="{post['date']}">{pretty(post['date'])}</time> <span aria-hidden="true">·</span> {post['minutes']} min read</p>
      </header>
      <div class="content-column post-body">
        <aside class="post-takeaways" aria-labelledby="takeaways-title">
          <h2 id="takeaways-title">The short version</h2>
          <ul>
{takeaways}
          </ul>
        </aside>
{indent(render(post['body']), 8)}
        <h2 id="questions">Questions founders ask me</h2>
{faq}
      </div>
    </article>
    <section class="section page-cta" aria-labelledby="cta-title">
      <div class="content-column">
        <h2 id="cta-title">{esc(post['cta_title'])}</h2>
        <p class="section-lede">{esc(post['cta_text'])}</p>
        <a class="button button-primary button-glow js-cta" href="/work-with-us">Book a free audit call</a>
      </div>
    </section>
    <section class="section post-related" aria-labelledby="related-title">
      <div class="wide-column">
        <div class="section-heading"><h2 id="related-title">Keep reading</h2></div>
        <div class="post-grid">
{related}
        </div>
        <p class="post-all"><a href="/blog">All articles</a></p>
      </div>
    </section>
  </main>

""" + footer() + f"""  <script src="/script.js" defer></script>
</body>
</html>
"""
    (ROOT / "blog" / f"{post['slug']}.html").write_text(page)
    md = (f"# {post['title']}\n\n{post['dek']}\n\nBy Sanjay Tamang, founder of Presage Retention. Published {pretty(post['date'])}. "
          f"Category: {post['category']}. {post['minutes']} minute read.\n\n## The short version\n\n"
          + "\n".join(f"- {t}" for t in post["takeaways"]) + "\n\n" + post["body"].strip() + "\n\n## Questions founders ask me\n\n"
          + "\n\n".join(f"### {q}\n\n{a}" for q, a in post["faq"])
          + f"\n\n## {post['cta_title']}\n\n{post['cta_text']} [Book a free audit call](/work-with-us).\n\n"
          + "More articles: [Presage Retention blog](/blog/index.md)\n")
    md = absolute(md)
    (ROOT / "blog" / f"{post['slug']}.md").write_text(md)
    return md

def indent(text, n):
    pad = " " * n
    return "\n".join(pad + line if line else line for line in text.split("\n"))

def build_index():
    title = "Blog: Klaviyo, Retention & Subscriptions | Presage Retention"
    desc = "Practical guides on Klaviyo flows, repeat purchases and subscription retention with Loop, written by Presage founder Sanjay Tamang for ecommerce brands."
    assert len(title) <= 65 and 70 <= len(desc) <= 160, (len(title), len(desc))
    url = f"{SITE}/blog"
    graph = [
        {"@type": "CollectionPage", "@id": f"{url}#webpage", "url": url, "name": title, "description": desc,
         "isPartOf": {"@type": "WebSite", "@id": f"{SITE}/#website", "name": "Presage Retention", "url": f"{SITE}/"},
         "about": {"@id": f"{SITE}/#business"}, "dateModified": LATEST, "inLanguage": "en"},
        {"@type": "Blog", "@id": f"{url}#blog", "name": "Presage Retention blog", "url": url, "description": desc,
         "publisher": {"@id": f"{SITE}/#business"},
         "author": {"@type": "Person", "@id": f"{SITE}/#founder", "name": "Sanjay Tamang", "url": f"{SITE}/sanjay"},
         "blogPost": [{"@type": "BlogPosting", "@id": f"{SITE}/blog/{p['slug']}#article", "headline": p["title"],
                       "url": f"{SITE}/blog/{p['slug']}", "datePublished": p["date"]} for p in POSTS]},
        crumbs([("Presage Retention", "/"), ("Blog", "/blog")]),
    ]
    sections = ""
    for name, slug, blurb in CATEGORIES:
        cards = "\n".join(card(p) for p in POSTS if p["category"] == name)
        sections += f"""    <section class="section blog-group" id="{slug}" aria-labelledby="{slug}-title">
      <div class="wide-column">
        <div class="section-heading"><h2 id="{slug}-title">{name}</h2>
          <p class="section-lede">{esc(blurb)}</p></div>
        <div class="post-grid">
{cards}
        </div>
      </div>
    </section>
"""
    jump = "\n".join(f'        <li><a href="#{slug}">{name}</a></li>' for name, slug, _ in CATEGORIES)
    page = head(title, desc, "/blog", "website", graph) + NAV + f"""
  <main class="page" id="main">
    <header class="page-intro content-column">
      <p class="page-eyebrow">Blog</p>
      <h1>Notes on retention, Klaviyo and subscriptions.</h1>
      <p class="section-lede">I'm Sanjay, founder of Presage. This is where I write down what I'd tell a founder on a call: how to get the second order, what to build in Klaviyo first, and how to keep subscribers past month three.</p>
      <ul class="pill-list blog-jump" aria-label="Jump to a topic">
{jump}
      </ul>
    </header>
{sections}    <section class="section page-cta" aria-labelledby="cta-title">
      <div class="content-column">
        <h2 id="cta-title">Want me to look at your account?</h2>
        <p class="section-lede">A free 30-minute call. You leave with a clear picture of where your repeat revenue is leaking and what I'd fix first.</p>
        <a class="button button-primary button-glow js-cta" href="/work-with-us">Book a free audit call</a>
      </div>
    </section>
  </main>

""" + footer() + f"""  <script src="/script.js" defer></script>
</body>
</html>
"""
    (ROOT / "blog" / "index.html").write_text(page)
    md = "# Presage Retention blog\n\nNotes on retention, Klaviyo and subscriptions for ecommerce brands, written by Sanjay Tamang, founder of Presage Retention.\n"
    for name, slug, blurb in CATEGORIES:
        md += f"\n## {name}\n\n{blurb}\n\n" + "\n".join(
            f"- [{p['title']}]({SITE}/blog/{p['slug']}.md): {p['description']}" for p in POSTS if p["category"] == name) + "\n"
    md += f"\n## Work with Presage\n\n[Book a free audit call]({SITE}/work-with-us).\n"
    (ROOT / "blog" / "index.md").write_text(md)

def build_feed():
    items = "".join(f"""  <item>
    <title>{esc(p['title'])}</title>
    <link>{SITE}/blog/{p['slug']}</link>
    <guid isPermaLink="true">{SITE}/blog/{p['slug']}</guid>
    <pubDate>{datetime.date.fromisoformat(p['date']).strftime('%a, %d %b %Y')} 00:00:00 GMT</pubDate>
    <category>{esc(p['category'])}</category>
    <description>{esc(p['description'])}</description>
  </item>
""" for p in POSTS)
    (ROOT / "blog" / "feed.xml").write_text(f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Presage Retention blog</title>
  <link>{SITE}/blog</link>
  <atom:link href="{SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
  <description>Notes on retention, Klaviyo and subscriptions for ecommerce brands, by Sanjay Tamang.</description>
  <language>en</language>
{items}</channel>
</rss>
""")

def blog_section():
    """The Blog list for llms.txt and the head of llms-full.txt."""
    out = (f"## Blog\n\nArticles by Sanjay Tamang on retention, Klaviyo and subscriptions for ecommerce brands. "
           f"Each is also available as Markdown.\n\n- [Blog index]({SITE}/blog/index.md): every article, grouped by topic.\n")
    for p in POSTS:
        out += f"- [{p['title']}]({SITE}/blog/{p['slug']}.md): {p['description']}\n"
    return out + "\n"

def update_llms(full):
    for name in ("llms.txt", "llms-full.txt"):
        path = ROOT / name
        text = re.sub(r"## Blog\n.*?(?=## Optional\n)", "", path.read_text(), flags=re.S)
        assert text.count("## Optional\n") == 1, name
        text = text.replace("## Optional\n", blog_section() + "## Optional\n")
        if name == "llms-full.txt":
            text = re.sub(r'<page title="[^"]*" url="' + re.escape(SITE) + r'/blog[^"]*">\n.*?\n</page>\n+', "", text, flags=re.S).rstrip("\n") + "\n"
            index_md = (ROOT / "blog" / "index.md").read_text().strip()
            blocks = [("Blog", "/blog", index_md)] + [(p["title"], f"/blog/{p['slug']}", md.strip()) for p, md in zip(POSTS, full)]
            for title, path_, md in blocks:
                assert '"' not in title, title
                text += f'\n<page title="{title}" url="{SITE}{path_}">\n\n{md}\n\n[Back to Presage Retention]({SITE}/)\n\n</page>\n'
        path.write_text(text)

def update_sitemap():
    path = ROOT / "sitemap.xml"
    xml = re.sub(r"  <url>\s*<loc>" + re.escape(SITE) + r"/blog[^<]*</loc>\s*<lastmod>[^<]*</lastmod>\s*</url>\n", "", path.read_text())
    entries = [("/blog", LATEST)] + [(f"/blog/{p['slug']}", p["updated"]) for p in POSTS]
    block = "".join(f"  <url>\n    <loc>{SITE}{loc}</loc>\n    <lastmod>{mod}</lastmod>\n  </url>\n" for loc, mod in entries)
    assert xml.count("</urlset>") == 1
    path.write_text(xml.replace("</urlset>", block + "</urlset>"))

if __name__ == "__main__":
    (ROOT / "blog").mkdir(exist_ok=True)
    slugs = [p["slug"] for p in POSTS]
    assert len(slugs) == len(set(slugs))
    for p in POSTS:
        p["minutes"] = max(2, round(words(p) / 220))
        for r in p["related"]:
            assert r in BY_SLUG and r != p["slug"], (p["slug"], r)
        for href in re.findall(r"\]\((/[^)]*)\)", p["body"] + " ".join(a for _, a in p["faq"])):
            ok = href in ("/", "/process", "/services", "/work-with-us", "/sanjay", "/about", "/blog", "/#calculator") or href[len("/blog/"):] in BY_SLUG
            assert ok, (p["slug"], href)
    keep = {"index.html", "index.md", "feed.xml"} | {f"{s}.{ext}" for s in slugs for ext in ("html", "md")}
    for old in (ROOT / "blog").iterdir():
        if old.name not in keep:
            old.unlink()  # a post that was renamed or removed
    full = [build_post(p) for p in POSTS]
    build_index()
    build_feed()
    update_sitemap()
    update_llms(full)
    for p in POSTS:
        print(f"{p['slug']:46s} {words(p):5d} words  {p['minutes']} min  title {len(p['seo_title']) + 20}  desc {len(p['description'])}")
