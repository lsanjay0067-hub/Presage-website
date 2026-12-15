const CALENDLY_URL = "https://calendly.com/sanjay-presageretention/30min?hide_event_type_details=1&hide_gdpr_banner=1&primary_color=1fab54";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Booking CTAs link to /work-with-us everywhere (what search engines and
// no-JS visitors follow). On the homepage script.js opens the booking modal
// instead; see the .js-cta click handler further down.

document.querySelectorAll("[data-year]").forEach((year) => {
  year.textContent = new Date().getFullYear();
});

const header = document.querySelector("[data-header]");
const hero = document.querySelector(".hero");

// ---------- phone menu ----------
const navToggle = document.querySelector("[data-nav-toggle]");
if (header && navToggle) {
  const setMenu = (open) => {
    header.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  navToggle.addEventListener("click", () => setMenu(!header.classList.contains("is-open")));
  header.querySelectorAll(".nav-links a, .button-nav").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
  document.addEventListener("click", (event) => {
    if (header.classList.contains("is-open") && !header.contains(event.target)) setMenu(false);
  });
}

if (header && hero) {
  const headerObserver = new IntersectionObserver(
    ([entry]) => header.classList.toggle("is-scrolled", !entry.isIntersecting),
    { threshold: 0.08 }
  );
  headerObserver.observe(hero);
} else if (header) {
  // Inner pages have no hero to watch: show the bar as soon as the page moves.
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// ---------- hero backdrop ----------
// The email wall, light leak, vignette, bottom fade and grain are painted on
// one <canvas> rather than as a dozen full-density composited layers. The
// backing store is capped at the stitched images' own resolution, so it costs
// a few MB regardless of screen density. It only paints while the hero is on
// screen, the tab is visible and no modal is open.
const wall = document.querySelector("[data-wall]");
let heroIdle = false;
let wallKick = () => {};

if (wall && wall.getContext) {
  const ctx = wall.getContext("2d", { alpha: true });
  const SRC_W = 340; // stitched column image width in px
  const BG = "9, 15, 21"; // --bg as rgb
  const MAX_PIXELS = 2e6;
  // Each source is given without an extension: AVIF first (about half the
  // bytes), falling back to WebP on browsers that cannot decode AVIF.
  const loadImage = (base, high) => {
    const img = new Image();
    img.decoding = "async";
    if (high) img.fetchPriority = "high";
    img.onload = () => { img.ready = true; wallKick(true); };
    img.onerror = () => {
      if (img.src.endsWith(".avif")) img.src = `${base}.webp`;
    };
    img.src = `${base}.avif`;
    return img;
  };
  // The wall reads like a video behind the copy: columns under the left-hand
  // text are soft-focus and dim, columns on the right sharp and brighter.
  // The soft and heavy versions are pre-blurred files (wall-N-soft,
  // wall-N-heavy), so nothing is blurred live. Phones show two columns, both
  // under the text, so both are soft. Only the variants on screen download.
  const sources = wall.dataset.srcs.split(" ");
  const images = {};
  const variantFor = (i) => {
    if (cols <= 2) return "soft";
    const centre = (i + 0.5) / cols;
    return centre < 0.35 ? "heavy" : centre < 0.6 ? "soft" : "sharp";
  };
  const alphaFor = (i) => (cols <= 2 ? 0.5 : 0.34 + 0.56 * ((i + 0.5) / cols));
  const imageFor = (i) => {
    const variant = variantFor(i);
    const key = `${i}:${variant}`;
    if (!images[key]) images[key] = loadImage(variant === "sharp" ? sources[i] : `${sources[i]}-${variant}`, i < 2);
    return images[key];
  };
  const ensureImages = (count) => {
    for (let i = 0; i < Math.min(count, sources.length); i += 1) if (!sequenceColumn(i)) imageFor(i);
    if (cols >= 3) ensureSequence();
  };

  // The right-hand column plays every email in turn (01 to 10) instead of
  // repeating its own pair. These are the same files the carousel below
  // uses, so they download once for both.
  const sequenceBases = (wall.dataset.sequence || "").split(" ").filter(Boolean);
  const sequence = [];
  const sequenceColumn = (i) => cols >= 3 && sequenceBases.length > 0 && i === cols - 1;
  const ensureSequence = () => {
    for (let k = sequence.length; k < sequenceBases.length; k += 1) sequence.push(loadImage(sequenceBases[k], false));
  };
  const atmos = loadImage(wall.dataset.atmos, false);

  // Fine static grain: a small tile of white specks with random alpha.
  const grainTile = document.createElement("canvas");
  grainTile.width = grainTile.height = 128;
  const grainCtx = grainTile.getContext("2d");
  const grainData = grainCtx.createImageData(128, 128);
  for (let i = 0; i < grainData.data.length; i += 4) {
    grainData.data[i] = grainData.data[i + 1] = grainData.data[i + 2] = 255;
    grainData.data[i + 3] = Math.random() * 140;
  }
  grainCtx.putImageData(grainData, 0, 0);
  const grain = ctx.createPattern(grainTile, "repeat");

  // Group blur: the wall is blurred as one layer over all the columns
  // together, rather than column by column, so no card or column edges show.
  // It is graded like a camera's depth of field: a strong blur over the first
  // column, easing through a light blur across the second, third and fourth
  // (enough to soften every edge), to clear on the right-hand column. Both
  // levels come from shrinking the frame and growing it back with smoothing,
  // which is cheap. Phones blur the whole wall evenly.
  const blurLight = document.createElement("canvas"); // 1/6 size: light blur
  const blurTiny = document.createElement("canvas"); // 1/22 size
  const blurStrong = document.createElement("canvas"); // tiny grown to 1/6: strong blur
  const lightCtx = blurLight.getContext("2d");
  const tinyCtx = blurTiny.getContext("2d");
  const strongCtx = blurStrong.getContext("2d");
  const sizeTo = (canvas, w, h) => {
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };
  const maskWith = (c, w, h, stops) => {
    const fade = c.createLinearGradient(0, 0, w, 0);
    stops.forEach(([at, alpha]) => fade.addColorStop(at, `rgba(0, 0, 0, ${alpha})`));
    c.globalCompositeOperation = "destination-in";
    c.fillStyle = fade;
    c.fillRect(0, 0, w, h);
  };
  // Rebuilt every frame, so the blurred and clear parts move together
  // without any stepping where they meet.
  const groupBlur = () => {
    const W = wall.width;
    const H = wall.height;
    const phone = cols <= 2;
    const sw = Math.max(1, Math.round(W / 6));
    const sh = Math.max(1, Math.round(H / 6));
    const tw = Math.max(1, Math.round(W / 22));
    const th = Math.max(1, Math.round(H / 22));
    sizeTo(blurLight, sw, sh);
    sizeTo(blurStrong, sw, sh);
    sizeTo(blurTiny, tw, th);
    for (const c of [lightCtx, tinyCtx, strongCtx]) {
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      c.globalCompositeOperation = "copy";
    }
    lightCtx.drawImage(wall, 0, 0, W, H, 0, 0, sw, sh);
    tinyCtx.drawImage(blurLight, 0, 0, sw, sh, 0, 0, tw, th);
    strongCtx.drawImage(blurTiny, 0, 0, tw, th, 0, 0, sw, sh);
    if (!phone) {
      // Light blur: covers the first three columns and only the left edge
      // of the fourth, which stays mostly clear.
      maskWith(lightCtx, sw, sh, [[0, 1], [0.5, 1], [0.6, 0.6], [0.68, 0.22], [0.76, 0]]);
      // Strong blur: the first column, easing out across the second and third.
      maskWith(strongCtx, sw, sh, [[0, 1], [0.2, 1], [0.42, 0.55], [0.62, 0]]);
    }
    // Merge both levels at the small size, so only one full-size draw is
    // needed per frame.
    lightCtx.globalCompositeOperation = "source-over";
    lightCtx.drawImage(blurStrong, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    // Plain bilinear is enough to enlarge an already-blurred image, and it
    // costs well under half of the "high" setting.
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "low";
    ctx.drawImage(blurLight, 0, 0, sw, sh, 0, 0, W, H);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  };

  let cols = 5, gap = 18, colW = 0, scale = 1, loopSeconds = 46;
  let elapsed = 0, last = 0, raf = 0, released = false;

  const measure = () => {
    const root = getComputedStyle(document.documentElement);
    cols = parseInt(root.getPropertyValue("--wall-cols"), 10) || 5;
    ensureImages(cols);
    gap = parseFloat(root.getPropertyValue("--wall-gap")) || 18;
    loopSeconds = parseFloat(root.getPropertyValue("--wall-speed")) || 46;
    const width = wall.clientWidth;
    const height = wall.clientHeight;
    colW = (width - (cols - 1) * gap) / cols;
    // Never store more pixels than the source images hold or the screen shows,
    // and never more than about two million in total, so a very large monitor
    // costs the same as a laptop.
    scale = Math.min(window.devicePixelRatio || 1, Math.max(1, SRC_W / colW), 1.5);
    scale = Math.min(scale, Math.sqrt(MAX_PIXELS / Math.max(1, width * height)));
    // Phones show the wall as one even, heavy blur, so half resolution looks
    // the same and paints about nine times fewer pixels per frame.
    if (cols <= 2) scale = Math.min(scale, 0.5);
    const w = Math.round(width * scale);
    const h = Math.round(height * scale);
    if (wall.width !== w || wall.height !== h) {
      wall.width = w;
      wall.height = h;
    }
  };

  const paint = () => {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    // Opaque page colour first, so the blur below has no see-through gaps
    // between columns to leave edges in.
    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgb(${BG})`;
    ctx.fillRect(0, 0, wall.clientWidth, wall.clientHeight);
    const height = wall.clientHeight;
    const progress = (elapsed / loopSeconds) % 1;
    for (let i = 0; i < cols && i < sources.length; i += 1) {
      if (sequenceColumn(i)) {
        // Same pace as the paired columns: two cards per loop period.
        const cardH = colW * (1120 / 524);
        const gapY = colW * (20 / 340);
        const step = cardH + gapY;
        const period = step * sequence.length;
        const offset = ((elapsed * 2 * step) / loopSeconds) % period;
        const shift = i % 2 === 0 ? period - offset : offset;
        const x = i * (colW + gap);
        ctx.globalAlpha = alphaFor(i);
        for (let k = 0, y = -shift; y < height; k += 1, y += step) {
          const card = sequence[k % sequence.length];
          if (card.ready && y + cardH > 0) ctx.drawImage(card, x, y, colW, cardH);
        }
        continue;
      }
      const img = imageFor(i);
      if (!img.ready) continue;
      ctx.globalAlpha = alphaFor(i);
      const loopH = (img.naturalHeight / img.naturalWidth) * colW;
      // Even columns drift down, odd columns drift up.
      const shift = (i % 2 === 0 ? 1 - progress : progress) * loopH;
      const x = i * (colW + gap);
      for (let y = -shift; y < height; y += loopH) ctx.drawImage(img, x, y, colW, loopH);
    }
    const width = wall.clientWidth;
    ctx.globalAlpha = 1;
    groupBlur();
    // Shade behind the copy: darkest at the left edge, clearing to the right
    // so the emails there stay visible. Phones carry text across the full
    // width, so they get an even, lighter shade.
    const shade = ctx.createLinearGradient(0, 0, width, 0);
    if (cols <= 2) {
      shade.addColorStop(0, `rgba(${BG}, 0.56)`);
      shade.addColorStop(1, `rgba(${BG}, 0.34)`);
    } else {
      shade.addColorStop(0, `rgba(${BG}, 0.72)`);
      shade.addColorStop(0.4, `rgba(${BG}, 0.46)`);
      shade.addColorStop(0.68, `rgba(${BG}, 0.06)`);
      shade.addColorStop(1, `rgba(${BG}, 0)`);
    }
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
    // Light leak, vignette and the fade into the page colour, stretched to
    // the hero exactly as the percentage-based CSS gradients were.
    if (atmos.ready) ctx.drawImage(atmos, 0, 0, width, height);
    // Grain at one speck per backing pixel.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, wall.width, wall.height);
  };

  const running = () => !prefersReducedMotion && !heroIdle && !document.hidden && !document.body.classList.contains("has-modal");
  const frame = (now) => {
    raf = 0;
    if (!running()) { last = 0; return; }
    // Phones repaint at most 30 times a second: the wall drifts slowly, and
    // this halves the work (a quarter on 120Hz screens).
    if (cols <= 2 && last && now - last < 30) {
      raf = requestAnimationFrame(frame);
      return;
    }
    if (last) elapsed += Math.min(0.1, (now - last) / 1000);
    last = now;
    paint();
    raf = requestAnimationFrame(frame);
  };
  wallKick = (repaint) => {
    if (released) return;
    if (repaint && !raf) paint();
    if (!raf && running()) raf = requestAnimationFrame(frame);
  };

  // Far from the hero the canvas gives its pixels back entirely; it is
  // re-created and painted again before the hero scrolls back into view.
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === !released) return;
      released = !entry.isIntersecting;
      if (released) {
        wall.width = wall.height = 1;
      } else {
        measure();
        wallKick(true);
      }
    }, { rootMargin: "700px 0px" }).observe(hero);
  }

  let resizeQueued = false;
  let lastWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    // Phone browsers fire resize each time the toolbar slides in or out. The
    // width is unchanged then, and the canvas must not be rebuilt for it.
    if (window.innerWidth === lastWidth && wall.width > 1 && window.matchMedia("(hover: none)").matches) return;
    lastWidth = window.innerWidth;
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      if (released) return;
      measure();
      wallKick(true);
    });
  });
  measure();
  wallKick(true);
}

// Stop painting the wall whenever the hero is off-screen or the tab is hidden.
if (hero) {
  const setIdle = (idle) => {
    heroIdle = idle;
    hero.classList.toggle("is-idle", idle);
    wallKick();
  };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => setIdle(!entry.isIntersecting), { threshold: 0 }).observe(hero);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) setIdle(true);
    else setIdle(hero.getBoundingClientRect().bottom <= 0);
  });
}

const revealItems = [...document.querySelectorAll(".reveal")];
const showReveal = (item) => item.classList.add("is-visible");

if (prefersReducedMotion) {
  revealItems.forEach(showReveal);
} else {
  // IntersectionObserver does the work normally; the scroll sweep below is a
  // belt-and-braces fallback so a throttled or late observer can never leave
  // a section invisible.
  let pending = revealItems.slice();

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          showReveal(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -6%" }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  let sweeping = false;
  const sweep = () => {
    sweeping = false;
    const limit = window.innerHeight * 0.94;
    pending = pending.filter((item) => {
      if (item.getBoundingClientRect().top > limit) return true;
      showReveal(item);
      return false;
    });
  };
  const queueSweep = () => {
    if (sweeping || !pending.length) return;
    sweeping = true;
    requestAnimationFrame(sweep);
  };
  window.addEventListener("scroll", queueSweep, { passive: true });
  window.addEventListener("resize", queueSweep);
  queueSweep();
}

// Nav links are real page URLs (/process, /services) or homepage sections
// (/#results). A link to the page you are on is marked current; a link to a
// section on this page lights up while that section is in view.
const samePage = (link) => link.pathname.replace(/\/$/, "") === window.location.pathname.replace(/\.html$|\/$/, "");
const navLinks = [...document.querySelectorAll(".nav-links a")];
navLinks.forEach((link) => {
  if (samePage(link) && !link.hash) {
    link.classList.add("is-active");
    link.setAttribute("aria-current", "page");
  }
});
const navSections = navLinks
  .filter((link) => samePage(link) && link.hash)
  .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
  .filter((item) => item.section);

if (navSections.length && "IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const item = navSections.find((n) => n.section === entry.target);
        if (!item) return;
        item.link.classList.toggle("is-active", entry.isIntersecting);
        if (entry.isIntersecting) item.link.setAttribute("aria-current", "location");
        else item.link.removeAttribute("aria-current");
      });
    },
    { rootMargin: "-42% 0px -42%", threshold: 0 }
  );
  navSections.forEach(({ section }) => sectionObserver.observe(section));
}

document.querySelectorAll("[data-faq]").forEach((faq) => {
  const items = [...faq.querySelectorAll(".faq-item")];
  items.forEach((item) => {
    const question = item.querySelector(".faq-question");
    if (!question) return;
    question.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");
      items.forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".faq-question")?.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        question.setAttribute("aria-expanded", "true");
      }
    });
  });
});

// ---------- FAQ: phones show three questions until expanded ----------
const faqMore = document.querySelector("[data-faq-more]");
const faqList = document.querySelector("#faq-list");
if (faqMore && faqList) {
  faqMore.addEventListener("click", () => {
    const expanded = faqList.classList.toggle("is-expanded");
    faqMore.setAttribute("aria-expanded", String(expanded));
    faqMore.textContent = expanded ? "See less" : "See more";
  });
}

// ---------- FAQ as a chat with Sanjay ----------
// The questions and answers stay in the page as the plain FAQ (for search
// engines and anyone without JavaScript). With JavaScript they become a chat
// panel: a "Ask anything" box that, once clicked, offers every question as a
// button; picking one (or typing a question) gets Sanjay's answer as a reply.
const faqSection = document.querySelector("#faqs");
if (faqSection && faqList) {
  const pairs = [...faqList.querySelectorAll(".faq-item")].map((item) => ({
    q: item.querySelector(".faq-question span:last-child")?.textContent.trim() || "",
    a: item.querySelector(".faq-answer-inner")?.innerHTML || "",
  })).filter((pair) => pair.q && pair.a);

  if (pairs.length) {
    const panel = document.createElement("div");
    panel.className = "faq-chat";
    panel.innerHTML = `
      <div class="chat-head">
        <span class="chat-avatar"><img src="./Assets/avatar.webp" alt="" width="40" height="40" loading="lazy" decoding="async"><span class="chat-online" aria-hidden="true"></span></span>
        <span class="chat-who"><b>Sanjay</b><small>Founder, Presage</small></span>
      </div>
      <div class="chat-log" role="log" aria-live="polite" aria-label="Questions and answers" data-chat-log>
        <div class="chat-msg is-them"><p>Hi, I'm Sanjay, thanks for stopping by. Ask me anything about working with Presage, or tap the box below to see what brands usually ask me. And if you'd rather just talk, I'm always up for a call to see if we're a fit.</p></div>
      </div>
      <div class="chat-suggest" data-chat-suggest hidden></div>
      <form class="chat-input" data-chat-form>
        <input type="text" name="q" autocomplete="off" enterkeyhint="send" placeholder="Ask anything… like “Is this right for my brand?”" aria-label="Ask a question">
        <button type="submit" aria-label="Send question"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>`;
    const log = panel.querySelector("[data-chat-log]");
    const suggest = panel.querySelector("[data-chat-suggest]");
    const form = panel.querySelector("[data-chat-form]");
    const input = form.querySelector("input");
    // Phones get the shorter prompt so it is not cut off.
    if (window.matchMedia("(max-width: 540px)").matches) input.placeholder = "Is this right for my brand?";

    const chips = pairs.map((pair, i) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chat-chip";
      chip.textContent = pair.q;
      chip.addEventListener("click", () => ask(pair.q, i));
      suggest.append(chip);
      return chip;
    });

    const openSuggestions = () => {
      suggest.hidden = false;
      panel.classList.add("is-asking");
    };
    input.addEventListener("focus", openSuggestions);
    input.addEventListener("click", openSuggestions);

    const toBottom = () => log.scrollTo({ top: log.scrollHeight, behavior: prefersReducedMotion ? "auto" : "smooth" });
    const bubble = (who, fill) => {
      const msg = document.createElement("div");
      msg.className = `chat-msg is-${who}`;
      fill(msg);
      log.append(msg);
      toBottom();
      return msg;
    };

    // Typed questions are matched to the closest FAQ by shared keywords;
    // anything too far from all of them gets an invitation to a call.
    const STOP = new Set("this that with your what does have will from about they them there would could should into over when where which ours yours their also just like make more most much need some than then very want".split(" "));
    const words = (text) => (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => w.length >= 4 && !STOP.has(w));
    const stem = (w) => w.replace(/(ing|ed|es|s)$/, "");
    const closest = (text) => {
      const asked = new Set(words(text).map(stem));
      let best = -1;
      let bestScore = 0;
      pairs.forEach((pair, i) => {
        const inQ = new Set(words(pair.q).map(stem));
        const inA = new Set(words(pair.a.replace(/<[^>]+>/g, " ")).map(stem));
        let score = 0;
        asked.forEach((w) => { score += inQ.has(w) ? 2 : inA.has(w) ? 1 : 0; });
        if (score > bestScore) { bestScore = score; best = i; }
      });
      return bestScore >= 2 ? best : -1;
    };

    let busy = false;
    const ask = (text, index) => {
      if (busy || !text) return;
      busy = true;
      bubble("me", (msg) => {
        const p = document.createElement("p");
        p.textContent = text;
        msg.append(p);
      });
      if (index >= 0) chips[index].classList.add("is-asked");
      const typing = bubble("them", (msg) => {
        msg.classList.add("is-typing");
        msg.setAttribute("aria-label", "Sanjay is typing");
        msg.innerHTML = "<span></span><span></span><span></span>";
      });
      window.setTimeout(() => {
        typing.classList.remove("is-typing");
        typing.removeAttribute("aria-label");
        typing.innerHTML = index >= 0
          ? pairs[index].a
          : '<p>Great question, and honestly one I\'d love to answer for your brand specifically. <a href="/work-with-us">Grab a 30-minute call with me</a> and we\'ll see if we\'re a fit, no pressure either way.</p>';
        toBottom();
        busy = false;
      }, prefersReducedMotion ? 0 : 700);
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) { openSuggestions(); return; }
      input.value = "";
      ask(text, closest(text));
    });

    faqList.after(panel);
    faqSection.classList.add("has-chat");
  }
}

// ---------- case studies ----------
// Touch screens have no hover, so the card that sits fully in view gets its
// colour back instead.
const caseCards = document.querySelectorAll("[data-case]");
if (caseCards.length && window.matchMedia("(hover: none)").matches && "IntersectionObserver" in window) {
  const caseWatch = new IntersectionObserver(
    (entries) => entries.forEach((entry) => entry.target.classList.toggle("is-lit", entry.intersectionRatio >= 0.9)),
    { threshold: [0, 0.9, 1] }
  );
  caseCards.forEach((card) => caseWatch.observe(card));
}

const bookingModal = document.querySelector("[data-booking-modal]");
const calendlyParent = bookingModal?.querySelector("[data-calendly-parent]");
let calendlyMounted = false;

// ---------- Calendly: loaded only when someone chooses to book ----------
// Calendly's calendar is about 3.3MB and takes 20+ seconds on a phone, so it
// is never fetched by scrolling or by a touch. It loads when someone taps a
// booking button or "Show available times", or, on desktop, hovers a button
// with a mouse (fast connections can afford a head start).
let calendlyLoading = null;
function loadCalendly() {
  if (window.Calendly) return Promise.resolve();
  if (calendlyLoading) return calendlyLoading;
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "https://assets.calendly.com/assets/external/widget.css";
  document.head.append(css);
  calendlyLoading = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://assets.calendly.com/assets/external/widget.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      calendlyLoading = null;
      reject(new Error("Calendly failed to load"));
    };
    document.head.append(script);
  });
  return calendlyLoading;
}

const CALENDLY_PAGE = "https://calendly.com/sanjay-presageretention/30min";
function calendarError(parent) {
  parent.innerHTML = `<p class="calendar-error">The calendar could not load. <a href="${CALENDLY_PAGE}" target="_blank" rel="noopener">Open the booking page</a>.</p>`;
}

// The booking section's calendar shows by itself on desktop, once the visitor
// scrolls to within about 400px of it. Calendly is about 9MB unpacked and
// takes many seconds on a phone, so on touch screens it never loads from
// scrolling: the homepage shows a "Show available times" button instead, and
// the booking page (marked data-calendar-auto, where booking is the whole
// point) loads it once the page itself has finished loading.
const inlineCalendly = document.querySelector(".calendly-inline-widget");
let inlineMounted = false;
function mountInlineCalendly() {
  if (!inlineCalendly || inlineMounted) return;
  inlineMounted = true;
  loadCalendly()
    .then(() => {
      // widget.js scans for inline widgets itself when it runs; only mount if it did not.
      if (!inlineCalendly.querySelector("iframe")) {
        window.Calendly.initInlineWidget({ url: CALENDLY_URL, parentElement: inlineCalendly });
      }
    })
    .catch(() => {
      inlineMounted = false;
      calendarError(inlineCalendly);
    });
}
const touchScreen = window.matchMedia("(hover: none), (max-width: 900px)").matches;
if (inlineCalendly && touchScreen && !inlineCalendly.hasAttribute("data-calendar-auto")) {
  const gate = document.createElement("div");
  gate.className = "calendar-gate";
  gate.innerHTML = `<p class="calendar-gate-title">Pick a time that suits you</p><p>A 30 minute call with Sanjay. Tap to see the calendar.</p><button class="button button-primary" type="button">Show available times</button><a class="calendar-gate-link" href="${CALENDLY_PAGE}" target="_blank" rel="noopener">or open the booking page</a>`;
  // The widget leaves the page until it is asked for: Calendly's script
  // fills every .calendly-inline-widget it finds, which would otherwise
  // load this one too when a booking button opens the pop-up.
  const holder = inlineCalendly.parentElement;
  holder.classList.add("is-gated");
  inlineCalendly.replaceWith(gate);
  gate.querySelector("button").addEventListener("click", () => {
    holder.classList.remove("is-gated");
    gate.replaceWith(inlineCalendly);
    mountInlineCalendly();
  });
} else if (inlineCalendly && touchScreen) {
  if (document.readyState === "complete") setTimeout(mountInlineCalendly, 600);
  else window.addEventListener("load", () => setTimeout(mountInlineCalendly, 600), { once: true });
} else if (inlineCalendly) {
  if ("IntersectionObserver" in window) {
    const calendarWatch = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      calendarWatch.disconnect();
      mountInlineCalendly();
    }, { rootMargin: "400px 0px" });
    calendarWatch.observe(inlineCalendly);
  } else {
    mountInlineCalendly();
  }
}

let bookingClosing = false;

// ---------- booking modal: 60-second countdown, restarts on each open ----------
const bookingTimerEl = bookingModal?.querySelector("[data-booking-timer]");
const bookingAvatarEl = bookingModal?.querySelector(".booking-modal-avatar");
let bookingTimerId = null;
function renderBookingTimer(seconds) {
  if (bookingTimerEl) bookingTimerEl.textContent = `0:${String(seconds).padStart(2, "0")}`;
}
function stopBookingTimer() {
  clearInterval(bookingTimerId);
  bookingTimerId = null;
}
function startBookingTimer() {
  if (!bookingTimerEl) return;
  stopBookingTimer();
  const endsAt = Date.now() + 60000;
  renderBookingTimer(60);
  bookingAvatarEl?.classList.remove("is-off");
  bookingTimerId = setInterval(() => {
    const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    renderBookingTimer(left);
    if (left === 0) {
      stopBookingTimer();
      bookingAvatarEl?.classList.add("is-off");
    }
  }, 250);
}

// Opens the booking modal at once; the calendar inside it loads in the
// background (a "Loading calendar" note shows until it arrives).
function openBooking() {
  if (!bookingModal || !calendlyParent) return false;
  if (!calendlyMounted) {
    calendlyMounted = true;
    loadCalendly()
      .then(() => window.Calendly.initInlineWidget({ url: CALENDLY_URL, parentElement: calendlyParent }))
      .catch(() => {
        calendlyMounted = false;
        calendarError(calendlyParent);
      });
  }
  bookingClosing = false;
  bookingModal.classList.remove("is-closing");
  bookingModal.hidden = false;
  document.body.classList.add("has-modal");
  startBookingTimer();
  bookingModal.querySelector(".booking-modal-close")?.focus();
  return true;
}

function closeBooking() {
  if (!bookingModal || bookingModal.hidden || bookingClosing) return;
  bookingClosing = true;
  stopBookingTimer();
  bookingModal.classList.add("is-closing");
  const dialog = bookingModal.querySelector(".booking-modal-dialog");
  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    dialog?.removeEventListener("animationend", finish);
    bookingModal.classList.remove("is-closing");
    bookingModal.hidden = true;
    document.body.classList.remove("has-modal");
    wallKick();
    bookingClosing = false;
  };
  dialog?.addEventListener("animationend", finish);
  setTimeout(finish, 260); // safety net if the animation never reports back
}

document.querySelectorAll(".js-cta").forEach((trigger) => {
  if (!bookingModal) return;
  // Desktop only: a mouse hovering a booking button gets the calendar a head
  // start. Touches never trigger it, so phones only download it on a tap.
  trigger.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") loadCalendly().catch(() => {});
  }, { once: true });
  trigger.addEventListener("click", (event) => {
    if (openBooking()) event.preventDefault();
  });
});

bookingModal?.querySelectorAll("[data-booking-close]").forEach((el) => el.addEventListener("click", closeBooking));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeBooking();
});

// ---------- horizontal email strip: images load after the hero ----------
// The carousel sits right under the hero, so the browser would otherwise
// fetch all its emails during the first load. They start when the visitor
// heads towards the carousel, or once the page has finished loading and the
// browser is idle, whichever comes first.
const stripImages = [...document.querySelectorAll(".strip-track [data-src]")];
if (stripImages.length) {
  let started = false;
  const startStrip = () => {
    if (started) return;
    started = true;
    stripImages.forEach((img) => {
      const source = img.parentElement.querySelector("source[data-srcset]");
      if (source) source.srcset = source.dataset.srcset;
      img.src = img.dataset.src;
    });
  };
  const stripEl = document.querySelector("[data-strip]");
  if (stripEl && "IntersectionObserver" in window) {
    new IntersectionObserver((entries, observer) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      startStrip();
    }, { rootMargin: "0px" }).observe(stripEl);
  }
  const whenIdle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1200));
  if (document.readyState === "complete") whenIdle(startStrip);
  else window.addEventListener("load", () => whenIdle(startStrip), { once: true });
}

// ---------- horizontal email strip: pause when out of view ----------
const strip = document.querySelector("[data-strip]");
if (strip && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => strip.classList.toggle("is-idle", !entry.isIntersecting), { threshold: 0 }).observe(strip);
}

// ---------- hero: content fades out as it scrolls away ----------
// Writes opacity/transform straight onto the two layers (compositor-only
// properties) instead of a custom property that restyles the whole hero.
if (hero && !prefersReducedMotion) {
  const heroInner = hero.querySelector(".hero-inner");
  const heroBackdrop = hero.querySelector(".hero-wall");
  let fadeQueued = false;
  let lastFade = -1;
  const paintFade = () => {
    fadeQueued = false;
    const fade = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * 0.85)));
    if (Math.abs(fade - lastFade) < 0.002) return;
    lastFade = fade;
    if (heroInner) {
      heroInner.style.opacity = String(Math.max(0, 1 - fade * 1.2));
      heroInner.style.transform = `translate3d(0, ${(-48 * fade).toFixed(1)}px, 0)`;
    }
    if (heroBackdrop) heroBackdrop.style.opacity = String(1 - fade * 0.85);
  };
  const queueFade = () => {
    if (fadeQueued || (lastFade === 1 && window.scrollY > hero.offsetHeight)) return;
    fadeQueued = true;
    requestAnimationFrame(paintFade);
  };
  window.addEventListener("scroll", queueFade, { passive: true });
  window.addEventListener("resize", queueFade);
  paintFade();
}

// ---------- first 60 days: circles light as the rail fills on scroll ----------
// The card nearest the middle of the screen is "in focus" and grows past the
// others. The focus follows the scroll both ways, so every card gets its turn
// going down and again coming back up.
const days = document.querySelector("[data-days]");
if (days) {
  const steps = [...days.querySelectorAll("[data-days-step]")];
  const cards = steps.map((step) => step.querySelector(".days-card"));
  let focused = -1;
  const nums = steps.map((step) => step.querySelector(".days-num"));
  const rail = days.querySelector(".days-rail");
  const fill = days.querySelector("[data-days-fill]");
  let ticking = false;
  let watching = false;

  const paint = () => {
    ticking = false;
    const line = window.innerHeight * 0.62;
    const railBox = rail.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (line - railBox.top) / railBox.height));
    fill.style.transform = `scaleY(${progress})`;
    steps.forEach((step, i) => {
      if (i === 0) return; // step one is always lit
      const box = nums[i].getBoundingClientRect();
      step.classList.toggle("is-lit", box.top + box.height / 2 <= line);
    });

    // Focus: the card whose centre is closest to the middle of the screen.
    // offsetTop is used rather than the drawn box so the card's own scaling
    // never feeds back into which card wins.
    const mid = window.innerHeight * 0.5;
    const listTop = days.getBoundingClientRect().top;
    let best = 0;
    let bestDistance = Infinity;
    steps.forEach((step, i) => {
      const centre = listTop + step.offsetTop + cards[i].offsetHeight / 2;
      const distance = Math.abs(centre - mid);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    });
    if (best !== focused) {
      if (focused >= 0) steps[focused].classList.remove("is-focus");
      steps[best].classList.add("is-focus");
      focused = best;
    }
  };

  const request = () => {
    if (!watching || ticking) return;
    ticking = true;
    requestAnimationFrame(paint);
  };

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      watching = entry.isIntersecting;
      if (watching) request();
    }, { rootMargin: "20% 0px 20% 0px" }).observe(days);
  } else {
    watching = true;
  }

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  request();
}

// ---------- hero client logos: one set, cloned to fill the screen, looping right to left ----------
const logos = document.querySelector("[data-logos]");
if (logos && !prefersReducedMotion) {
  const track = logos.firstElementChild;
  const set = [...track.children];
  logos.classList.add("is-moving");
  const fit = () => {
    const one = track.offsetWidth / (track.children.length / set.length);
    while (track.offsetWidth < window.innerWidth + one) {
      set.forEach((img) => {
        const copy = img.cloneNode();
        copy.alt = "";
        copy.setAttribute("aria-hidden", "true");
        track.append(copy);
      });
    }
    track.style.setProperty("--logos-set", `${one}px`);
    track.style.setProperty("--logos-time", `${one / 36}s`);
  };
  fit();
  window.addEventListener("resize", fit);
}

// ---------- customer journey: rails split, merge and light on scroll, like the 60-days rail ----------
const journey = document.querySelector("[data-journey]");
if (journey) {
  const svg = journey.querySelector("svg");
  const nodes = Object.fromEntries([...journey.querySelectorAll("[data-node]")].map((n) => [n.dataset.node, n]));
  const edges = Object.values(nodes).flatMap((from) =>
    (from.dataset.to || "").split(" ").filter(Boolean).map((to) => ({ from, to: nodes[to] })));
  let ticking = false;
  let watching = false;

  const paint = () => {
    ticking = false;
    const top = journey.getBoundingClientRect().top;
    const line = prefersReducedMotion ? Infinity : window.innerHeight * 0.62 - top;
    edges.forEach((e) => {
      e.fill.style.strokeDashoffset = 1 - Math.min(1, Math.max(0, (line - e.y1) / (e.y2 - e.y1)));
    });
    Object.values(nodes).forEach((n) => {
      const box = n.getBoundingClientRect();
      n.classList.toggle("is-lit", box.top + box.height / 2 - top <= line);
    });
  };

  // Square rails with rounded corners: a split turns just below its parent,
  // a merge just above its child, so lines leave and arrive together.
  const draw = () => {
    const box = journey.getBoundingClientRect();
    let paths = "";
    edges.forEach((e) => {
      const a = e.from.getBoundingClientRect();
      const b = e.to.getBoundingClientRect();
      const x1 = a.left + a.width / 2 - box.left;
      const x2 = b.left + b.width / 2 - box.left;
      e.y1 = a.bottom - box.top;
      e.y2 = b.top - box.top;
      const merge = edges.filter((o) => o.to === e.to).length > 1;
      const split = e.from.dataset.to.includes(" ");
      const my = merge ? e.y2 - 28 : split ? e.y1 + 28 : (e.y1 + e.y2) / 2;
      const dx = Math.sign(x2 - x1);
      const r = Math.min(20, Math.abs(x2 - x1) / 2);
      const d = dx
        ? `M${x1} ${e.y1}V${my - r}Q${x1} ${my} ${x1 + dx * r} ${my}H${x2 - dx * r}Q${x2} ${my} ${x2} ${my + r}V${e.y2}`
        : `M${x1} ${e.y1}V${e.y2}`;
      paths += `<path d="${d}"/><path class="is-fill" d="${d}" pathLength="1"/>`;
    });
    svg.innerHTML = paths;
    svg.querySelectorAll(".is-fill").forEach((path, i) => { edges[i].fill = path; });
    paint();
  };

  const request = () => {
    if (!watching || ticking) return;
    ticking = true;
    requestAnimationFrame(paint);
  };

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      watching = entry.isIntersecting;
      if (watching) draw(); // re-measure in case anything above changed height
    }, { rootMargin: "20% 0px 20% 0px" }).observe(journey);
  } else {
    watching = true;
  }

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", draw);
  draw();

  // ---- step details ----
  // Every step carries a hidden .journey-detail (what starts it, the emails
  // in order, what ends it). One card shows it: beside the step on hover or
  // keyboard focus, and as a sheet at the bottom of the screen on touch.
  const pop = document.createElement("div");
  pop.className = "journey-pop";
  pop.setAttribute("role", "region");
  pop.setAttribute("aria-live", "polite");
  pop.setAttribute("aria-label", "Step details");
  pop.hidden = true;
  document.body.append(pop);
  const sheet = window.matchMedia("(hover: none), (max-width: 760px)");
  let openNode = null;
  let closeTimer = 0;

  const place = () => {
    if (!openNode) return;
    pop.classList.toggle("is-sheet", sheet.matches);
    if (sheet.matches) {
      pop.style.left = "";
      pop.style.top = "";
      pop.style.width = "";
      return;
    }
    const box = openNode.getBoundingClientRect();
    const gap = 14;
    const edge = 16;
    pop.style.width = "";
    let w = pop.offsetWidth;
    // Beside the step: to its right when there is room, else to its left.
    // On a tighter window the card narrows a little before it gives up.
    const roomRight = window.innerWidth - edge - (box.right + gap);
    const roomLeft = box.left - gap - edge;
    const room = Math.max(roomRight, roomLeft);
    const beside = room >= Math.min(w, 240);
    if (beside && room < w) {
      w = Math.floor(room);
      pop.style.width = `${w}px`;
    }
    const h = pop.offsetHeight;
    const header = document.querySelector("[data-header]");
    const minTop = (header ? header.getBoundingClientRect().bottom : 0) + 12;
    let left;
    let top;
    if (beside) {
      left = roomRight >= w ? box.right + gap : box.left - gap - w;
      // Level with the step, clear of the fixed header and inside the window.
      top = Math.max(minTop, Math.min(box.top + box.height / 2 - h / 2, window.innerHeight - h - 12));
    } else {
      // No room on either side: centred under the step, or above it when the
      // window ends first. It never sits on top of its own step.
      left = Math.min(Math.max(edge, box.left + box.width / 2 - w / 2), window.innerWidth - edge - w);
      top = box.bottom + gap;
      if (top + h > window.innerHeight - 12 && box.top - gap - h >= minTop) top = box.top - gap - h;
    }
    pop.style.left = `${Math.round(left + window.scrollX)}px`;
    pop.style.top = `${Math.round(top + window.scrollY)}px`;
  };

  const closeDetail = () => {
    clearTimeout(closeTimer);
    if (!openNode) return;
    openNode.classList.remove("is-open");
    openNode.querySelector(".journey-trigger").setAttribute("aria-expanded", "false");
    openNode = null;
    pop.classList.remove("is-open");
    pop.hidden = true;
  };

  // Details show only where the section asks for them (the process page)
  // and only on a desktop with a mouse or keyboard. Elsewhere the map is a
  // plain diagram and its steps are skipped by the keyboard.
  const detailsOn = () => Boolean(journey.closest("[data-journey-details]")) && !sheet.matches;
  const syncTriggers = () => journey.querySelectorAll(".journey-trigger").forEach((t) => {
    if (detailsOn()) t.removeAttribute("tabindex"); else t.tabIndex = -1;
  });
  syncTriggers();
  sheet.addEventListener("change", () => { closeDetail(); syncTriggers(); });

  const openDetail = (node) => {
    clearTimeout(closeTimer);
    if (!detailsOn()) return;
    if (openNode === node) return;
    closeDetail();
    const trigger = node.querySelector(".journey-trigger");
    const detail = node.querySelector(".journey-detail");
    if (!detail) return;
    openNode = node;
    pop.innerHTML = `<button class="journey-pop-close" type="button" aria-label="Close details"></button>`
      + `<p class="journey-pop-kicker">${trigger.querySelector("small").innerHTML} <i>${detail.dataset.note}</i></p>`
      + `<h3>${trigger.querySelector("b").innerHTML}</h3>${detail.innerHTML}`;
    pop.hidden = false;
    pop.scrollTop = 0;
    node.classList.add("is-open");
    trigger.setAttribute("aria-expanded", "true");
    place();
    // Next frame, so the card fades in from its resting place.
    requestAnimationFrame(() => { if (openNode === node) pop.classList.add("is-open"); });
  };

  Object.values(nodes).forEach((node) => {
    const trigger = node.querySelector(".journey-trigger");
    if (!trigger) return;
    trigger.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse" && !sheet.matches) openDetail(node);
    });
    trigger.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse" || sheet.matches) return;
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => { if (document.activeElement !== trigger) closeDetail(); }, 140);
    });
    trigger.addEventListener("focus", () => { if (!sheet.matches && trigger.matches(":focus-visible")) openDetail(node); });
    trigger.addEventListener("blur", () => { if (!sheet.matches && openNode === node) closeDetail(); });
    trigger.addEventListener("click", () => {
      // A tap opens the sheet and a second tap closes it; a click with a
      // mouse just keeps the card open.
      if (sheet.matches && openNode === node) closeDetail();
      else openDetail(node);
    });
  });

  pop.addEventListener("click", (event) => {
    if (event.target.closest(".journey-pop-close")) closeDetail();
  });
  document.addEventListener("pointerdown", (event) => {
    if (openNode && !pop.contains(event.target) && !event.target.closest(".journey-trigger")) closeDetail();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeDetail();
  });
  // Only a change in width closes it: phones fire resize whenever the
  // browser bar slides away during a scroll.
  let popWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === popWidth) return;
    popWidth = window.innerWidth;
    closeDetail();
  });
}

// ---------- retention calculator ----------
const calc = document.querySelector("[data-calc]");
if (calc) {
  const inputs = [...calc.querySelectorAll("input")];
  const pips = calc.querySelector("[data-pips]");
  const out = Object.fromEntries([...calc.querySelectorAll("[data-out]")].map((el) => [el.dataset.out, el]));
  const money = (n) => `${n < 0 ? "-" : ""}$${Math.round(Math.abs(n)).toLocaleString("en-US")}`;
  const when = (order, freq) => (order <= 1 ? "On the first purchase" : `~${Math.round(((order - 1) / freq) * 12)} months after first order`);

  const update = () => {
    const v = {};
    inputs.forEach((el) => {
      v[el.name] = Number(el.value);
      el.style.setProperty("--p", `${((el.value - el.min) / (el.max - el.min)) * 100}%`);
      const o = el.previousElementSibling.querySelector("output");
      o.textContent = o.dataset.unit === "$" ? `$${el.value}` : el.value + o.dataset.unit;
    });
    const perOrder = (v.aov * v.margin) / 100;
    const even = Math.ceil(v.cac / perOrder);
    const comp = Math.ceil((3 * v.cac) / perOrder); // 3:1 LTV:CAC, the usual healthy benchmark
    const orders = v.freq * v.life;
    const kept = Math.floor(orders);
    const ratio = (orders * perOrder) / v.cac;
    const short = Math.max(1, comp - kept);

    out.even.textContent = `Order ${even}`;
    out.evenWhen.textContent = when(even, v.freq);
    out.comp.textContent = `Order ${comp}`;
    out.compWhen.textContent = when(comp, v.freq);
    out.rev.textContent = money(orders * v.aov);
    out.orders.textContent = `${orders.toFixed(1)} orders over ${v.life} yr`;
    out.profit.textContent = money(orders * perOrder - v.cac);
    out.ratio.textContent = `${ratio.toFixed(1)}× LTV:CAC`;
    out.note.textContent = ratio >= 3
      ? `Your customers stay long enough to compound. Every order after ${comp} is the retention program paying for itself.`
      : ratio >= 1
        ? `You break even, but customers leave ${short} order${short > 1 ? "s" : ""} short of compounding. That gap is what retention closes.`
        : "Customers leave before paying back what it cost to acquire them. Retention is the difference between a loss and a profit here.";

    const count = Math.min(24, Math.max(comp, kept, even) + 1);
    pips.innerHTML = Array.from({ length: count }, (_, i) => {
      const n = i + 1;
      const state = n > kept ? "lost" : n < even ? "paid" : n === even ? "even" : "profit";
      return `<li class="is-${state}"></li>`;
    }).join("");
  };

  calc.addEventListener("input", update);
  update();
}

// ---------- testimonials: a soft gradient per person, picked from each card's unique id ----------
// The same id always gives the same colours; the initials sit on top.
document.querySelectorAll("[data-avatar]").forEach((el) => {
  let h = 2166136261;
  for (const ch of el.dataset.avatar) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const hue = 110 + (h % 120); // greens through teals to blues, in the site palette
  el.style.background = `linear-gradient(135deg, hsl(${hue} 45% 52%), hsl(${hue + 40} 40% 26%))`;
});

// Floating cards only animate while the section is near the screen.
const proof = document.querySelector(".proof-section");
if (proof && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => proof.classList.toggle("is-near", entry.isIntersecting), { rootMargin: "20% 0px" }).observe(proof);
} else if (proof) {
  proof.classList.add("is-near");
}
