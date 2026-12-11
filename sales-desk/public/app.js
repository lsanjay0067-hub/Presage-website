// Sales Desk front end. No framework: one state object and a few render functions.
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const slug = (s) => String(s).toLowerCase().replace(/[^a-z]+/g, '-');
const DAY = 86400000;

let S = { brands: [], queue: [], high: [], stats: {}, stages: [], chats: [], settings: {}, leads: [], drafts: [], leadRuns: [], context: {}, contextFields: [] };
let chatId = null;
let busy = false;
let brandTab = 'all';
let leadTab = 'new';
const drafting = new Set(); // brand ids Claude is writing for

const api = async (path, opts = {}) => {
  const res = await fetch(`/api/${path}`, {
    method: opts.method || (opts.body ? 'POST' : 'GET'),
    headers: opts.body ? { 'Content-Type': 'application/json' } : {},
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
};

function ago(iso) {
  if (!iso) return '';
  const ms = Date.now() - Date.parse(iso);
  if (ms < 0) {
    const d = Math.ceil(-ms / DAY);
    return d <= 1 ? 'today' : `in ${d}d`;
  }
  const h = Math.floor(ms / 3600000);
  if (h < 1) return 'just now';
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(ms / DAY);
  if (d === 1) return 'yesterday';
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
const fitDots = (n) => `<span class="fit" title="Fit ${n}/5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const status = (s) => `<span class="status s-${slug(s)}">${esc(s)}</span>`;
const channelName = { email: 'Email', linkedin: 'LinkedIn', instagram: 'Instagram', other: 'Other', upwork: 'Upwork', reddit: 'Reddit', x: 'X', contra: 'Contra' };
const channel = (c) => (c ? `<span class="ch ch-${c}">${channelName[c] || c}</span>` : '');
const firstLine = (s) => String(s || '').split('\n').find((l) => l.trim()) || '';

function toast(text, tone = 'green') {
  const el = document.createElement('div');
  el.className = `toast t-${tone}`;
  el.textContent = text;
  $('#toasts').appendChild(el);
  setTimeout(() => el.classList.add('out'), 3400);
  setTimeout(() => el.remove(), 3800);
}

// ---------- Markdown (small, safe: escapes first) ----------
function md(src) {
  const blocks = [];
  const text = esc(src).replace(/```[\w-]*\n?([\s\S]*?)```/g, (_, code) => {
    blocks.push(`<pre><code>${code.replace(/\n$/, '')}</code></pre>`);
    return `\u0000${blocks.length - 1}\u0000`;
  });
  const inline = (s) => s
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const out = [];
  let list = null;
  let para = [];
  let quote = [];
  const flushPara = () => { if (para.length) out.push(`<p>${inline(para.join('<br>'))}</p>`); para = []; };
  const flushList = () => { if (list) out.push(`<${list.type}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.type}>`); list = null; };
  const flushQuote = () => { if (quote.length) out.push(`<blockquote>${inline(quote.join('<br>'))}</blockquote>`); quote = []; };
  for (const line of text.split('\n')) {
    let m;
    if (/^\u0000\d+\u0000$/.test(line.trim())) { flushPara(); flushList(); flushQuote(); out.push(line.trim()); continue; }
    if ((m = line.match(/^&gt;\s?(.*)$/))) { flushPara(); flushList(); quote.push(m[1]); continue; }
    flushQuote();
    if ((m = line.match(/^#{1,6}\s+(.*)$/))) { flushPara(); flushList(); out.push(`<h3>${inline(m[1])}</h3>`); continue; }
    if ((m = line.match(/^\s*[-*•]\s+(.*)$/))) { flushPara(); if (list?.type !== 'ul') { flushList(); list = { type: 'ul', items: [] }; } list.items.push(m[1]); continue; }
    if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) { flushPara(); if (list?.type !== 'ol') { flushList(); list = { type: 'ol', items: [] }; } list.items.push(m[1]); continue; }
    if (!line.trim() || /^-{3,}$/.test(line.trim())) { flushPara(); flushList(); continue; }
    flushList();
    para.push(line);
  }
  flushPara(); flushList(); flushQuote();
  return out.join('').replace(/\u0000(\d+)\u0000/g, (_, i) => blocks[i]);
}

// ---------- Data ----------
let seenYourMove = null;
let seenLeads = null;
let wasRunning = false;

async function refresh() {
  S = await api('state');
  // Notify on new replies and new leads (e.g. logged by Claude or the daily lead run).
  const yourMove = S.brands.filter((b) => b.status === 'Your move');
  if (seenYourMove) for (const b of yourMove) if (!seenYourMove.has(b.id)) toast(`${b.name} replied. Your move.`, 'orange');
  seenYourMove = new Set(yourMove.map((b) => b.id));
  const newLeads = S.leads.filter((l) => l.status === 'new');
  if (seenLeads) {
    const fresh = newLeads.filter((l) => !seenLeads.has(l.id)).length;
    if (fresh) toast(`${fresh} new ${fresh === 1 ? 'lead' : 'leads'} found`, 'cyan');
  }
  seenLeads = new Set(newLeads.map((l) => l.id));
  if (wasRunning && !S.leadRunning) {
    const r = S.leadRuns[0];
    if (r?.error) toast(`Lead search stopped: ${r.error}`, 'orange');
    else if (r && !r.found) toast('Lead search done. Nothing new this time.', 'cyan');
  }
  wasRunning = S.leadRunning;

  $('#nav-asap').textContent = S.stats.asap || '';
  $('#nav-leads').textContent = S.stats.newLeads || '';
  const conn = $('#conn');
  conn.classList.toggle('on', S.connected);
  conn.title = S.connected ? 'Claude connected' : 'Sign in to Claude for chat, drafts and leads';
  renderRecents();
  const view = currentView();
  if (view === 'today') renderToday();
  if (view === 'brands') renderBrands();
  if (view === 'leads') renderLeads();
  if (view === 'import') renderImport();
  if (view === 'context' && !$('#context').dataset.dirty) renderContext();
}

// ---------- Routing ----------
const currentView = () => (location.hash.match(/^#\/(\w+)/) || [, 'chat'])[1];

async function route() {
  const view = currentView();
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${view}`));
  document.querySelectorAll('[data-view]').forEach((a) => a.classList.toggle('active', a.dataset.view === view));
  $('#sidebar').classList.remove('open');
  closePanel();
  if (view === 'chat') {
    const id = location.hash.split('/')[2] || null;
    if (id !== chatId || !id) await openChat(id);
  }
  if (view === 'today') renderToday();
  if (view === 'brands') renderBrands();
  if (view === 'leads') renderLeads();
  if (view === 'import') renderImport();
  if (view === 'context') { delete $('#context').dataset.dirty; renderContext(); }
  renderRecents();
  $('.main').scrollTop = 0;
}

// ---------- Chat ----------
const SUGGESTIONS = [
  'Who should I reach out to today?',
  'Draft follow-ups for everyone gone quiet',
  'Find founders asking for email help this week',
];

function placeComposer(empty) {
  (empty ? $('#empty-slot') : $('#dock-slot')).appendChild($('#composer'));
  $('#empty').classList.toggle('hidden', !empty);
}

function greet() {
  const h = new Date().getHours();
  const part = h < 12 ? 'Morning' : h < 18 ? 'Afternoon' : 'Evening';
  const n = S.stats.yourMove;
  $('#greeting').innerHTML = n
    ? `${part}. <em>${n} ${n === 1 ? 'brand is' : 'brands are'}</em> waiting on you.`
    : `${part}. Who are we <em>landing</em> today?`;
}

async function openChat(id) {
  chatId = id;
  $('#thread').innerHTML = '';
  if (!id) {
    greet();
    placeComposer(true);
    $('#input').focus();
    return;
  }
  try {
    const c = await api(`chats/${id}`);
    for (const m of c.messages) appendMessage(m.role, m.text, m.tools);
    placeComposer(false);
    scrollDown();
  } catch {
    location.hash = '#/chat';
  }
}

function appendMessage(role, text, tools = []) {
  const el = document.createElement('div');
  el.className = `msg ${role}`;
  if (role === 'user') el.innerHTML = `<div class="bubble">${esc(text)}</div>`;
  else {
    const unique = [...new Set(tools)];
    el.innerHTML = `<div class="steps">${unique.map((t) => `<span>${esc(t)}</span>`).join('')}</div><div class="body">${md(text)}</div>${text ? '<button class="copy">Copy</button>' : ''}`;
    el.dataset.raw = text;
  }
  $('#thread').appendChild(el);
  return el;
}

const scrollDown = () => { const m = $('.main'); m.scrollTop = m.scrollHeight; };

async function send(text) {
  text = text.trim();
  if (!text || busy) return;
  busy = true;
  $('.send').disabled = true;
  placeComposer(false);
  appendMessage('user', text);
  const el = appendMessage('assistant', '');
  const body = $('.body', el);
  const steps = $('.steps', el);
  const shown = new Set();
  body.innerHTML = '<span class="thinking"><i></i><i></i><i></i></span>';
  scrollDown();

  let raw = '';
  let changed = false;
  try {
    const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatId, text }) });
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const events = buf.split('\n\n');
      buf = events.pop();
      for (const e of events) {
        if (!e.startsWith('data: ')) continue;
        const ev = JSON.parse(e.slice(6));
        if (ev.type === 'chat' && ev.id !== chatId) {
          chatId = ev.id;
          history.replaceState(null, '', `#/chat/${ev.id}`);
          S.chats = [{ id: ev.id, title: ev.title }, ...S.chats.filter((c) => c.id !== ev.id)];
          renderRecents();
        }
        if (ev.type === 'text') { raw += ev.text; body.innerHTML = md(raw); }
        if (ev.type === 'tool') {
          if (!shown.has(ev.label)) { shown.add(ev.label); steps.insertAdjacentHTML('beforeend', `<span>${esc(ev.label)}</span>`); }
          if (raw && !raw.endsWith('\n')) raw += '\n\n';
          if (!raw) body.innerHTML = '<span class="thinking"><i></i><i></i><i></i></span>';
        }
        if (ev.type === 'changed') {
          changed = true;
          if (ev.what === 'save_draft') toast('Draft saved to the brand', 'green');
          if (ev.what === 'save_lead') toast('Lead saved', 'cyan');
          if (ev.what === 'log_message') toast('Message logged', 'blue');
        }
        if (ev.type === 'error') body.insertAdjacentHTML('beforeend', `<div class="error">${esc(ev.message)}</div>`);
        scrollDown();
      }
    }
  } catch (err) {
    body.innerHTML = `<div class="error">${esc(err.message)}</div>`;
  }
  $('.thinking', body)?.remove();
  el.dataset.raw = raw.trim();
  if (raw.trim()) el.insertAdjacentHTML('beforeend', '<button class="copy">Copy</button>');
  busy = false;
  $('.send').disabled = false;
  $('#input').focus();
  refresh().catch(() => {});
}

function renderRecents() {
  $('#recents').innerHTML = S.chats.slice(0, 20).map((c) => `
    <li class="${c.id === chatId && currentView() === 'chat' ? 'active' : ''}">
      <a href="#/chat/${c.id}">${esc(c.title)}</a>
      <button data-action="delete-chat" data-id="${c.id}" aria-label="Delete chat">×</button>
    </li>`).join('');
}

function askAbout(prompt) {
  chatId = null;
  if (location.hash === '#/chat') openChat(null);
  else location.hash = '#/chat';
  setTimeout(() => send(prompt), 60);
}

// ---------- Today ----------
function renderToday() {
  const s = S.stats;
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const stat = (n, label, tone) => `<span class="${n && tone ? 'hot' : ''}" style="--tone: var(--c-${tone})"><b>${n || 0}</b>${label}</span>`;

  const reach = S.queue.slice(0, 8).map((b) => `
    <li class="row" data-brand="${b.id}">
      <span class="tone s-${slug(b.status)}"></span>
      <div class="main-col"><div class="title">${esc(b.name)} ${fitDots(b.fit)}</div><div class="line">${esc(b.reason)}</div></div>
      <button class="btn small" data-action="draft" data-id="${b.id}">${S.drafts.some((d) => d.brandId === b.id) ? 'View draft' : 'Draft'}</button>
    </li>`).join('');

  const drafts = S.drafts.slice(0, 6).map((d) => `
    <li class="row" data-brand="${d.brandId}">
      <div class="main-col"><div class="title">${esc(d.brand || '')} ${channel(d.channel)}</div><div class="line">${esc(d.subject || firstLine(d.body))}</div></div>
      <span class="side">${ago(d.createdAt)}</span>
    </li>`).join('');

  const leads = S.leads.filter((l) => l.status === 'new').slice(0, 3).map((l) => `
    <li class="row" data-action="go-leads">
      <span class="tone i-${l.intent}" style="background: var(--tone)"></span>
      <div class="main-col"><div class="title">${esc(l.company || l.person)} ${channel(l.source)}</div><div class="line">${esc(l.need)}</div></div>
      <span class="side">${esc(l.postedAt ? ago(l.postedAt) : '')}</span>
    </li>`).join('');

  const convos = S.brands.filter((b) => b.lastOutAt && b.stage !== 'Lost').sort((a, b) => b.urgency - a.urgency || b.lastOutAt.localeCompare(a.lastOutAt)).slice(0, 12).map((b) => `
    <li class="row" data-brand="${b.id}">
      <div class="main-col"><div class="title">${esc(b.name)}</div><div class="line">${channel(b.lastOutChannel)} · sent ${ago(b.lastOutAt)}${b.replies ? ` · ${b.replies} ${b.replies === 1 ? 'reply' : 'replies'}` : ''}</div></div>
      ${status(b.status)}
    </li>`).join('');

  $('#today').innerHTML = `
    <header class="page-head"><div><h1>Today</h1><p class="sub">${date}</p></div></header>
    <div class="summary">
      ${stat(s.asap, 'to reach out to', 'yellow')}
      ${stat(s.yourMove, 'waiting on you', 'orange')}
      ${stat(s.drafts, s.drafts === 1 ? 'draft ready' : 'drafts ready', 'green')}
      ${stat(s.newLeads, 'new leads', 'cyan')}
    </div>
    <section class="block">
      <div class="block-head"><h2>Reach out now</h2></div>
      <ul class="rows">${reach || '<li class="empty-note">Nothing urgent. Add prospects, import messages, or run the lead finder.</li>'}</ul>
    </section>
    ${drafts ? `<section class="block"><div class="block-head"><h2>Drafts ready</h2></div><ul class="rows">${drafts}</ul></section>` : ''}
    ${leads ? `<section class="block"><div class="block-head"><h2>New leads</h2><a href="#/leads">All leads</a></div><ul class="rows">${leads}</ul></section>` : ''}
    <section class="block">
      <div class="block-head"><h2>Conversations</h2><a href="#/brands">All brands</a></div>
      <ul class="rows">${convos || '<li class="empty-note">No messages yet. Import your outreach or mark a draft as sent.</li>'}</ul>
    </section>`;
}

// ---------- Leads ----------
function renderLeads() {
  const run = S.leadRuns[0];
  const list = S.leads.filter((l) => (leadTab === 'new' ? l.status === 'new' : l.status === 'saved'));
  const counts = { new: S.leads.filter((l) => l.status === 'new').length, saved: S.leads.filter((l) => l.status === 'saved').length };
  const runInfo = S.leadRunning
    ? '<span class="live">Searching LinkedIn, Upwork, Reddit and X. This takes a few minutes.</span>'
    : run ? `<span>Last search ${ago(run.at)} · ${run.found} found${run.error ? ' · stopped early' : ''}</span>` : '<span>No searches yet.</span>';

  $('#leads').innerHTML = `
    <header class="page-head">
      <div><h1>Leads</h1><p class="sub">Founders who said in the last 7 days that they need retention, email or CRM help.</p></div>
      <button class="btn primary" data-action="run-leads" ${S.leadRunning ? 'disabled' : ''}>${S.leadRunning ? 'Searching…' : 'Find leads now'}</button>
    </header>
    <div class="runbar">
      ${runInfo}
      <label class="switch"><input type="checkbox" data-action="toggle-schedule" ${S.settings.leadSchedule === 'daily' ? 'checked' : ''}>Search daily</label>
    </div>
    <div class="tabs">
      <button class="${leadTab === 'new' ? 'on' : ''}" data-action="lead-tab" data-tab="new">New<span class="n">${counts.new}</span></button>
      <button class="${leadTab === 'saved' ? 'on' : ''}" data-action="lead-tab" data-tab="saved">Added<span class="n">${counts.saved}</span></button>
    </div>
    <div>${list.map((l) => `
      <article class="lead i-${l.intent}">
        <div class="lead-top">
          <span class="who">${esc(l.company || l.person || 'Unknown')}</span>
          <span class="meta">${[l.person && l.company ? l.person : '', l.role, l.niche].filter(Boolean).map(esc).join(' · ')}</span>
          <span class="intent">${channel(l.source)} · ${esc(l.postedAt ? ago(l.postedAt) : 'date unknown')} · intent <b>${l.intent}/5</b></span>
        </div>
        <blockquote>“${esc(l.quote)}”</blockquote>
        <div class="why">${esc(l.why)}</div>
        <div class="actions">
          ${l.status === 'new'
            ? `<button class="btn small primary" data-action="accept-lead" data-id="${l.id}">Add and draft</button>
               <a class="btn small quiet" href="${esc(l.url)}" target="_blank" rel="noopener">Open post</a>
               <span class="spacer"></span>
               <button class="btn small quiet" data-action="dismiss-lead" data-id="${l.id}">Dismiss</button>`
            : `<button class="btn small" data-brand="${l.brandId}">Open brand</button>
               <a class="btn small quiet" href="${esc(l.url)}" target="_blank" rel="noopener">Open post</a>`}
        </div>
      </article>`).join('') || `<p class="empty-note">${leadTab === 'new' ? 'No new leads. Run a search, or let the daily search find them.' : 'Leads you add show here.'}</p>`}
    </div>`;
}

// ---------- Brands ----------
function renderBrands() {
  const q = ($('#brand-search')?.value || '').toLowerCase();
  const focused = document.activeElement?.id === 'brand-search';
  const tabs = {
    all: ['All', S.brands.filter((b) => b.stage !== 'Lost')],
    now: ['Act now', S.queue],
    high: ['High fit', S.high],
    won: ['Won', S.brands.filter((b) => b.stage === 'Won')],
  };
  let rows = tabs[brandTab][1];
  if (q) rows = rows.filter((b) => [b.name, b.category, b.contactName, b.domain, b.instagram].some((v) => v && v.toLowerCase().includes(q)));
  rows = [...rows].sort((a, b) => b.urgency - a.urgency || b.fit - a.fit || a.name.localeCompare(b.name));

  $('#brands').innerHTML = `
    <header class="page-head">
      <h1>Brands</h1>
      <div class="actions" style="margin:0">
        <input class="search" id="brand-search" type="search" placeholder="Search" value="${esc(q)}">
        <button class="btn" data-action="add-brand">Add brand</button>
      </div>
    </header>
    <div class="tabs">${Object.entries(tabs).map(([k, [label, list]]) => `<button class="${k === brandTab ? 'on' : ''}" data-action="brand-tab" data-tab="${k}">${label}<span class="n">${list.length}</span></button>`).join('')}</div>
    <ul class="rows">${rows.map((b) => `
      <li class="row" data-brand="${b.id}">
        <span class="tone s-${slug(b.status)}" style="background: var(--tone)"></span>
        <div class="main-col"><div class="title">${esc(b.name)} ${fitDots(b.fit)}</div><div class="line">${esc([b.category, b.nextStep].filter(Boolean).join(' · ') || b.stage)}</div></div>
        <span class="side">${b.lastTouchAt ? ago(b.lastTouchAt) : ''}</span>
        ${status(b.status)}
      </li>`).join('') || `<li class="empty-note">${S.brands.length ? 'No brands match.' : 'No brands yet. Add one, import messages, or add leads.'}</li>`}</ul>`;
  if (focused) { const s = $('#brand-search'); s.focus(); s.setSelectionRange(s.value.length, s.value.length); }
}

// ---------- Brand panel ----------
async function openBrand(id, { autoDraft = false } = {}) {
  const panel = $('#panel');
  let brand = { name: '', fit: 3, stage: 'Spotted' };
  let messages = [];
  let drafts = [];
  if (id) ({ brand, messages, drafts } = await api(`brands/${id}`));
  const opt = (list, cur) => list.map((v) => `<option ${v == cur ? 'selected' : ''}>${v}</option>`).join('');
  const field = (key, label, attrs = '') => `<label>${label}<input name="${key}" value="${esc(brand[key] || '')}" ${attrs}></label>`;

  const form = `
    <form id="brand-form">
      <input type="hidden" name="id" value="${esc(brand.id || '')}">
      <div class="form-grid">
        ${field('name', 'Brand', 'required')}
        ${field('category', 'Category')}
        <label>Fit<select name="fit">${opt([5, 4, 3, 2, 1], brand.fit)}</select></label>
        <label>Stage<select name="stage">${opt(S.stages, brand.stage)}</select></label>
        ${field('contactName', 'Contact')}
        ${field('contactEmail', 'Email', 'type="email"')}
        ${field('domain', 'Website')}
        ${field('instagram', 'Instagram')}
        ${field('nextStep', 'Next step')}
        ${field('nextDate', 'Due', 'type="date"')}
        <label class="full">Notes<textarea class="field" name="notes">${esc(brand.notes || '')}</textarea></label>
      </div>
      <div class="actions">
        ${id ? '<button type="button" class="btn small quiet danger" data-action="delete-brand">Delete brand</button>' : ''}
        <span class="spacer"></span>
        <button class="btn small primary" type="submit">Save</button>
      </div>
    </form>`;

  if (!id) {
    panel.innerHTML = `<div class="panel-head"><h2>New brand</h2><button class="btn small quiet" data-action="close-panel" aria-label="Close">Close</button></div><div style="margin-top:26px">${form}</div>`;
  } else {
    const draftCards = drafts.map((d) => `
      <div class="draft" data-draft="${d.id}">
        <div class="draft-head">${channel(d.channel)}<span class="note">${esc(d.note || '')}</span></div>
        ${d.channel === 'email' ? `<input class="subject" data-field="subject" value="${esc(d.subject)}" placeholder="Subject">` : ''}
        <textarea class="field" data-field="body">${esc(d.body)}</textarea>
        <div class="actions">
          <button class="btn small primary" data-action="draft-sent" data-id="${d.id}">Mark as sent</button>
          <button class="btn small" data-action="draft-copy" data-id="${d.id}">Copy</button>
          <span class="spacer"></span>
          <button class="btn small quiet" data-action="draft-redo">Redo</button>
          <button class="btn small quiet" data-action="draft-discard" data-id="${d.id}">Discard</button>
        </div>
      </div>`).join('');

    const isDrafting = drafting.has(brand.id);
    panel.innerHTML = `
      <div class="panel-head"><h2>${esc(brand.name)}</h2><button class="btn small quiet" data-action="close-panel">Close</button></div>
      <div class="meta">
        ${status(brand.status)} ${fitDots(brand.fit)} <span>${esc(brand.stage)}</span>
        ${brand.domain ? `<a href="https://${esc(brand.domain)}" target="_blank" rel="noopener">${esc(brand.domain)}</a>` : ''}
        ${brand.contactName ? `<span>${esc(brand.contactName)}</span>` : ''}
      </div>
      ${brand.reason ? `<p class="reason">${esc(brand.reason)}</p>` : ''}

      <h3>Next message</h3>
      ${isDrafting ? '<div class="writing"><span class="thinking"><i></i><i></i><i></i></span>Claude is writing. It reads the whole conversation and their site first.</div>' : draftCards}
      ${isDrafting ? '' : `
      <div class="draft-new" ${drafts.length ? 'hidden' : ''} id="draft-new">
        <input id="draft-note" placeholder="Angle or note for Claude (optional)">
        <button class="btn primary" data-action="draft-start">Draft with Claude</button>
      </div>`}

      <h3>Conversation${messages.length ? ` · ${messages.length}` : ''}</h3>
      <ul class="timeline">${messages.slice().reverse().map((m) => `
        <li class="${m.direction}" data-action="expand">
          <div class="tl-head"><span><span class="who">${m.direction === 'out' ? 'You' : 'Them'}</span> · ${channel(m.channel)}</span>
            <span>${new Date(m.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}<button class="tl-del" data-action="delete-msg" data-id="${m.id}" aria-label="Delete">×</button></span></div>
          ${m.subject ? `<div class="tl-subject">${esc(m.subject)}</div>` : ''}
          <div class="tl-body">${esc(m.body)}</div>
        </li>`).join('') || '<li class="empty-note" style="cursor:default">No messages yet.</li>'}</ul>

      <details>
        <summary>Log a message</summary>
        <form id="msg-form">
          <div class="form-grid">
            <label>Channel<select name="channel">${['email', 'linkedin', 'instagram', 'other'].map((c) => `<option value="${c}">${channelName[c]}</option>`).join('')}</select></label>
            <label>Who sent it<select name="direction"><option value="out">You</option><option value="in">Them</option></select></label>
            <label class="full">Subject<input name="subject"></label>
            <label class="full">Message<textarea class="field" name="body" required></textarea></label>
          </div>
          <div class="actions"><span class="spacer"></span><button class="btn small" type="submit">Log</button></div>
        </form>
      </details>
      <details><summary>Details</summary>${form}</details>`;
  }

  panel.dataset.id = id || '';
  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  $('#scrim').classList.add('open');
  if (!id) $('input[name=name]', panel).focus();
  if (id && autoDraft && !drafts.length && !drafting.has(id)) startDraft(id);
}

async function startDraft(brandId, note) {
  if (!S.connected) return toast('Sign in to Claude first (see README)', 'orange');
  drafting.add(brandId);
  if ($('#panel').dataset.id === brandId) openBrand(brandId);
  try {
    await api('draft', { body: { brandId, instruction: note || '' } });
    toast('Draft ready', 'green');
  } catch (err) {
    toast(err.message, 'orange');
  } finally {
    drafting.delete(brandId);
    await refresh();
    if ($('#panel').classList.contains('open') && $('#panel').dataset.id === brandId) openBrand(brandId);
  }
}

function closePanel() {
  $('#panel').classList.remove('open');
  $('#panel').setAttribute('aria-hidden', 'true');
  $('#scrim').classList.remove('open');
}

// ---------- Context ----------
function renderContext() {
  $('#context').innerHTML = `
    <header class="page-head"><div><h1>Context</h1><p class="sub">What Claude knows about Presage. It reads this for every chat, draft and lead search.</p></div></header>
    <form id="context-form">
      ${S.contextFields.map((f) => `
        <div class="ctx"><label>${esc(f.label)}<span class="hint">${esc(f.hint)}</span>
          <textarea class="field" name="${f.key}" rows="4">${esc(S.context[f.key] || '')}</textarea></label></div>`).join('')}
      <div class="sticky-save"><button class="btn primary" type="submit">Save context</button></div>
    </form>`;
  document.querySelectorAll('#context-form textarea').forEach(autosize);
}

function autosize(t) {
  t.style.height = 'auto';
  t.style.height = `${t.scrollHeight + 2}px`;
}

// ---------- Import ----------
function renderImport() {
  if (document.activeElement?.id?.startsWith('set-')) return;
  $('#set-names').value = S.settings.myNames || '';
  $('#set-emails').value = S.settings.myEmails || '';
}

async function importFiles(files) {
  const log = $('#import-log');
  for (const file of files) {
    const line = document.createElement('div');
    line.textContent = `Reading ${file.name}…`;
    log.prepend(line);
    try {
      const r = await api('import', { body: { filename: file.name, content: await file.text() } });
      line.innerHTML = `${esc(file.name)} <span class="muted">· ${r.messages} new messages${r.duplicates ? `, ${r.duplicates} already here` : ''}${r.brandsCreated ? `, ${r.brandsCreated} new brands` : ''}</span>`;
      toast(`${r.kind}: ${r.messages} new messages`, 'cyan');
    } catch (err) {
      line.innerHTML = `${esc(file.name)} <span class="error">${esc(err.message)}</span>`;
      toast(`Couldn't read ${file.name}`, 'orange');
    }
  }
  refresh();
}

// ---------- Events ----------
document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-action], [data-brand], .copy');
  if (!t) return;
  if (t.classList.contains('copy')) {
    await navigator.clipboard.writeText(t.closest('.msg').dataset.raw || '');
    t.textContent = 'Copied';
    setTimeout(() => (t.textContent = 'Copy'), 1200);
    return;
  }
  if (t.dataset.brand && !t.dataset.action) return openBrand(t.dataset.brand);
  const a = t.dataset.action;
  const panelId = $('#panel').dataset.id;

  if (a === 'new-chat') { chatId = null; if (location.hash === '#/chat') openChat(null); else location.hash = '#/chat'; }
  if (a === 'menu') $('#sidebar').classList.toggle('open');
  if (a === 'delete-chat') {
    e.preventDefault();
    await api(`chats/${t.dataset.id}`, { method: 'DELETE' });
    if (t.dataset.id === chatId) { chatId = null; location.hash = '#/chat'; openChat(null); }
    refresh();
  }
  if (a === 'chip') send(t.dataset.prompt);
  if (a === 'draft') { e.stopPropagation(); openBrand(t.dataset.id, { autoDraft: true }); }
  if (a === 'go-leads') location.hash = '#/leads';
  if (a === 'add-brand') openBrand(null);
  if (a === 'close-panel') closePanel();
  if (a === 'brand-tab') { brandTab = t.dataset.tab; renderBrands(); }
  if (a === 'lead-tab') { leadTab = t.dataset.tab; renderLeads(); }
  if (a === 'expand') t.classList.toggle('expanded');

  // Drafts
  if (a === 'draft-start') startDraft(panelId, $('#draft-note')?.value);
  if (a === 'draft-redo') { $('#draft-new').hidden = false; $('#draft-note').focus(); }
  if (a === 'draft-copy') {
    const card = t.closest('.draft');
    const subject = $('[data-field=subject]', card)?.value;
    await navigator.clipboard.writeText([subject, $('[data-field=body]', card).value].filter(Boolean).join('\n\n'));
    toast('Copied', 'green');
  }
  if (a === 'draft-sent') {
    await saveDraftEdits(t.closest('.draft'));
    await api(`drafts/${t.dataset.id}/sent`, { method: 'POST' });
    toast('Logged as sent. Follow-up set for 4 days.', 'blue');
    await refresh();
    openBrand(panelId);
  }
  if (a === 'draft-discard') {
    await api(`drafts/${t.dataset.id}`, { method: 'DELETE' });
    await refresh();
    openBrand(panelId);
  }

  // Leads
  if (a === 'run-leads') {
    try {
      await api('leads/run', { method: 'POST' });
      toast('Lead search started', 'cyan');
      await refresh();
    } catch (err) { toast(err.message, 'orange'); }
  }
  if (a === 'toggle-schedule') {
    S.settings = await api('settings', { body: { leadSchedule: t.checked ? 'daily' : 'off' } });
    toast(t.checked ? 'Lead search will run daily while Sales Desk is open' : 'Daily lead search off', 'cyan');
  }
  if (a === 'accept-lead') {
    const { brand } = await api(`leads/${t.dataset.id}/accept`, { method: 'POST' });
    toast(`Added ${brand.name}`, 'green');
    await refresh();
    openBrand(brand.id, { autoDraft: true });
  }
  if (a === 'dismiss-lead') {
    await api(`leads/${t.dataset.id}/dismiss`, { method: 'POST' });
    refresh();
  }

  if (a === 'delete-brand') {
    if (!confirm('Delete this brand, its messages and drafts?')) return;
    await api(`brands/${panelId}`, { method: 'DELETE' });
    closePanel();
    refresh();
  }
  if (a === 'delete-msg') {
    e.stopPropagation();
    await api(`messages/${t.dataset.id}`, { method: 'DELETE' });
    await refresh();
    openBrand(panelId);
  }
  if (a === 'save-settings') {
    S.settings = await api('settings', { body: { myNames: $('#set-names').value, myEmails: $('#set-emails').value } });
    toast('Saved', 'green');
  }
});

async function saveDraftEdits(card) {
  if (!card) return;
  const body = {};
  card.querySelectorAll('[data-field]').forEach((f) => (body[f.dataset.field] = f.value));
  await api(`drafts/${card.dataset.draft}`, { method: 'PATCH', body });
}

document.addEventListener('change', (e) => {
  const card = e.target.closest('.draft');
  if (card && e.target.dataset.field) saveDraftEdits(card).catch(() => {});
});

document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  // getAttribute: the brand form has a field named "id" that hides form.id
  const formId = form.getAttribute('id');
  if (formId === 'composer') {
    const input = $('#input');
    const text = input.value;
    input.value = '';
    input.style.height = '';
    return send(text);
  }
  const data = Object.fromEntries(new FormData(form));
  if (formId === 'brand-form') {
    if (!data.id) delete data.id;
    const { brand } = await api('brands', { body: data });
    toast(`Saved ${brand.name}`);
    await refresh();
    openBrand(brand.id);
  }
  if (formId === 'msg-form') {
    await api('messages', { body: { ...data, brandId: $('#panel').dataset.id, at: new Date().toISOString() } });
    toast(data.direction === 'in' ? 'Reply logged' : 'Message logged', 'blue');
    await refresh();
    openBrand($('#panel').dataset.id);
  }
  if (formId === 'context-form') {
    await api('context', { body: data });
    delete $('#context').dataset.dirty;
    toast('Context saved. Claude uses it from the next message.', 'green');
    refresh();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.target.id === 'input' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $('#composer').requestSubmit();
  }
  if (e.target.id === 'draft-note' && e.key === 'Enter') {
    e.preventDefault();
    startDraft($('#panel').dataset.id, e.target.value);
  }
  if (e.key === 'Escape') closePanel();
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'input') {
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 240)}px`;
  }
  if (e.target.id === 'brand-search') renderBrands();
  if (e.target.closest('#context-form')) { $('#context').dataset.dirty = '1'; autosize(e.target); }
});

const drop = $('#drop');
['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => importFiles([...e.dataTransfer.files]));
$('#file').addEventListener('change', (e) => { importFiles([...e.target.files]); e.target.value = ''; });

// ---------- Boot ----------
$('#empty-slot').appendChild($('#composer-tpl').content.cloneNode(true));
$('#chips').innerHTML = SUGGESTIONS.map((s) => `<button class="chip" data-action="chip" data-prompt="${esc(s)}">${esc(s)}</button>`).join('');
window.addEventListener('hashchange', route);
await refresh();
route();
// Poll for changes made elsewhere (Claude via MCP, the lead finder). Faster while a search runs.
(function poll() {
  setTimeout(async () => {
    const idle = !busy && document.visibilityState === 'visible' && !document.activeElement?.closest?.('#panel, #brand-search, #context-form');
    if (idle) await refresh().catch(() => {});
    poll();
  }, S.leadRunning ? 5000 : 12000);
})();
