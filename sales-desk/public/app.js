// Sales Desk front end. No framework: one state object, a few render functions.
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const slug = (s) => String(s).toLowerCase().replace(/[^a-z]+/g, '-');

let S = { brands: [], queue: [], high: [], stats: {}, byStage: {}, stages: [], chats: [], settings: {} };
let chatId = null;
let busy = false;
let brandFilter = 'All';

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

const DAY = 86400000;
function ago(iso) {
  if (!iso) return '—';
  const d = Math.floor((Date.now() - Date.parse(iso)) / DAY);
  if (d <= 0) return 'Today';
  if (d === 1) return 'Yesterday';
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
const fitDots = (n) => `<span class="fit" title="Fit ${n}/5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const status = (s) => `<span class="status s-${slug(s)}">${esc(s)}</span>`;
const channelName = { email: 'Email', linkedin: 'LinkedIn', instagram: 'Instagram', other: 'Other' };
const channel = (c) => (c ? `<span class="ch ch-${c}">${channelName[c]}</span>` : '<span class="muted">—</span>');

// Small notification in the corner.
function toast(text, tone = 'green') {
  let box = $('#toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  const el = document.createElement('div');
  el.className = `toast t-${tone}`;
  el.textContent = text;
  box.appendChild(el);
  setTimeout(() => el.classList.add('out'), 3200);
  setTimeout(() => el.remove(), 3600);
}

// ---------- Markdown (small, safe: escapes first) ----------
function md(src) {
  const blocks = [];
  let text = esc(src).replace(/```[\w-]*\n?([\s\S]*?)```/g, (_, code) => {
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
    if (!line.trim()) { flushPara(); flushList(); continue; }
    if (/^-{3,}$/.test(line.trim())) { flushPara(); flushList(); continue; }
    flushList();
    para.push(line);
  }
  flushPara(); flushList(); flushQuote();
  return out.join('').replace(/\u0000(\d+)\u0000/g, (_, i) => blocks[i]);
}

// ---------- Data ----------
let seenYourMove = null;
async function refresh() {
  S = await api('state');
  // Tell me when a brand newly replies (for example after Claude logs Gmail).
  const yourMove = S.brands.filter((b) => b.status === 'Your move');
  if (seenYourMove) for (const b of yourMove) if (!seenYourMove.has(b.id)) toast(`${b.name} replied. Your move.`, 'orange');
  seenYourMove = new Set(yourMove.map((b) => b.id));
  $('#nav-asap').textContent = S.stats.asap || '';
  $('#conn').innerHTML = S.connected
    ? '<span class="dot on"></span>Claude connected · local only'
    : '<span class="dot"></span>Local only · sign in to Claude for chat';
  renderRecents();
  const view = currentView();
  if (view === 'today') renderToday();
  if (view === 'brands') renderBrands();
  if (view === 'import') renderImport();
}

// ---------- Routing ----------
function currentView() {
  return (location.hash.match(/^#\/(\w+)/) || [, 'chat'])[1];
}
async function route() {
  const view = currentView();
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${view}`));
  document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.view === view));
  $('#sidebar').classList.remove('open');
  closePanel();
  if (view === 'chat') {
    const id = location.hash.split('/')[2] || null;
    if (id !== chatId || !id) await openChat(id);
  }
  if (view === 'today') renderToday();
  if (view === 'brands') renderBrands();
  if (view === 'import') renderImport();
  renderRecents();
}

// ---------- Chat ----------
const SUGGESTIONS = [
  'Who should I reach out to today?',
  'Where do my emails stand with every brand?',
  'Add a new prospect',
  'Draft follow-ups for everyone gone quiet',
];

function placeComposer(empty) {
  const form = $('#composer');
  (empty ? $('#empty-slot') : $('#dock-slot')).appendChild(form);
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
  const thread = $('#thread');
  thread.innerHTML = '';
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
    el.innerHTML = `<div class="steps">${tools.map((t) => `<span class="step">${esc(t)}</span>`).join('')}</div><div class="body">${md(text)}</div>${text ? '<button class="copy">Copy</button>' : ''}`;
    el.dataset.raw = text;
  }
  $('#thread').appendChild(el);
  return el;
}

const scrollDown = () => { const m = $('.main'); m.scrollTop = m.scrollHeight; };

async function send(text) {
  text = text.trim();
  if (!text || busy) return;
  if (currentView() !== 'chat') location.hash = chatId ? `#/chat/${chatId}` : '#/chat';
  busy = true;
  $('.send').disabled = true;
  placeComposer(false);
  appendMessage('user', text);
  const el = appendMessage('assistant', '');
  const body = $('.body', el);
  const steps = $('.steps', el);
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
          steps.insertAdjacentHTML('beforeend', `<span class="step">${esc(ev.label)}</span>`);
          if (/^(Saved|Logged)/.test(ev.label)) toast(`${ev.label} in your pipeline`, ev.label.startsWith('Logged') ? 'blue' : 'green');
          if (raw) raw += '\n\n';
          if (!raw) body.innerHTML = '<span class="thinking"><i></i><i></i><i></i></span>';
        }
        if (ev.type === 'changed') changed = true;
        if (ev.type === 'error') toast('Claude hit a problem', 'orange');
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
  if (changed) refresh();
  else refresh().catch(() => {});
}

function renderRecents() {
  $('#recents').innerHTML = S.chats.slice(0, 30).map((c) => `
    <li class="${c.id === chatId && currentView() === 'chat' ? 'active' : ''}">
      <a href="#/chat/${c.id}">${esc(c.title)}</a>
      <button data-action="delete-chat" data-id="${c.id}" aria-label="Delete chat">×</button>
    </li>`).join('') || '<li><span class="muted" style="padding:7px 12px">No chats yet</span></li>';
}

function askAbout(prompt) {
  chatId = null;
  if (location.hash === '#/chat') openChat(null);
  else location.hash = '#/chat';
  setTimeout(() => send(prompt), 50);
}

// ---------- Today ----------
function renderToday() {
  const s = S.stats;
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  $('#today-sub').textContent = `${date} · ${s.open || 0} open brands · ${s.sentThisWeek || 0} sent and ${s.repliesThisWeek || 0} ${s.repliesThisWeek === 1 ? 'reply' : 'replies'} this week`;
  $('#tiles').innerHTML = [
    ['Reach out now', s.asap, 'Need a message from you', 'yellow'],
    ['Waiting on you', s.yourMove, 'They replied last', 'orange'],
    ['High prospects', s.high, 'Fit 4 or 5, still open', 'pink'],
    ['Awaiting reply', s.waiting, 'We sent last', 'blue'],
  ].map(([label, value, note, tone]) => `<div class="tile c-${tone}${value ? ' hot' : ''}"><div class="label">${label}</div><div class="value">${value ?? 0}</div><div class="note">${note}</div></div>`).join('');

  const row = (b, why) => `<li class="q s-${slug(b.status)}">
      <div class="who" data-brand="${b.id}"><strong>${esc(b.name)}</strong>${fitDots(b.fit)}<span class="why">${esc(why)}</span></div>
      <button class="btn small" data-action="draft" data-name="${esc(b.name)}">Draft</button>
    </li>`;
  $('#queue').innerHTML = S.queue.slice(0, 10).map((b) => row(b, b.reason)).join('') || '<li class="empty-note">Nothing urgent. Add prospects or import messages to fill this up.</li>';
  $('#high').innerHTML = S.high.slice(0, 10).map((b) => row(b, `${b.status}${b.category ? ` · ${b.category}` : ''}${b.nextStep ? ` · Next: ${b.nextStep}` : ''}`)).join('') || '<li class="empty-note">No fit 4–5 brands yet.</li>';

  const contacted = S.brands.filter((b) => b.lastOutAt).sort((a, b) => b.urgency - a.urgency || a.lastOutAt.localeCompare(b.lastOutAt));
  $('#where').innerHTML = contacted.length ? `
    <thead><tr><th>Brand</th><th>Status</th><th>Last sent</th><th>Channel</th><th>Touches</th><th>Replies</th><th>Next step</th></tr></thead>
    <tbody>${contacted.map((b) => `<tr data-brand="${b.id}">
      <td><strong>${esc(b.name)}</strong></td><td>${status(b.status)}</td><td class="sm">${ago(b.lastOutAt)}</td>
      <td>${channel(b.lastOutChannel)}</td><td class="sm">${b.touches}</td><td class="sm">${b.replies}</td>
      <td class="sm">${esc(b.nextStep || '')}${b.nextDate ? ` <span class="muted">· ${esc(b.nextDate)}</span>` : ''}</td></tr>`).join('')}</tbody>`
    : '<tbody><tr><td class="muted">No messages logged yet. Import your outreach or tell Claude what you sent.</td></tr></tbody>';

  $('#stages').innerHTML = S.stages.map((st) => `<div class="stage st-${slug(st)}"><div class="n">${S.byStage[st] || 0}</div><div class="l">${st}</div></div>`).join('');
}

// ---------- Brands ----------
function renderBrands() {
  const filters = ['All', 'Reach out now', 'High fit', ...S.stages];
  $('#brand-filters').innerHTML = filters.map((f) => `<button class="${f === brandFilter ? 'on' : ''}" data-action="filter" data-f="${esc(f)}">${esc(f)}</button>`).join('');
  const q = $('#brand-search').value.toLowerCase();
  let rows = S.brands;
  if (brandFilter === 'Reach out now') rows = S.queue;
  else if (brandFilter === 'High fit') rows = rows.filter((b) => b.fit >= 4);
  else if (brandFilter !== 'All') rows = rows.filter((b) => b.stage === brandFilter);
  if (q) rows = rows.filter((b) => [b.name, b.category, b.contactName, b.domain, b.instagram].some((v) => v && v.toLowerCase().includes(q)));
  rows = [...rows].sort((a, b) => b.urgency - a.urgency || b.fit - a.fit || a.name.localeCompare(b.name));
  $('#brand-table').innerHTML = rows.length ? `
    <thead><tr><th>Brand</th><th>Fit</th><th>Stage</th><th>Status</th><th>Last touch</th><th>Channels</th><th>Next step</th></tr></thead>
    <tbody>${rows.map((b) => `<tr data-brand="${b.id}">
      <td><strong>${esc(b.name)}</strong>${b.category ? `<div class="sm">${esc(b.category)}</div>` : ''}</td>
      <td>${fitDots(b.fit)}</td><td class="sm">${esc(b.stage)}</td><td>${status(b.status)}</td>
      <td class="sm">${ago(b.lastTouchAt)}</td><td>${b.channels.map(channel).join(' ') || channel()}</td>
      <td class="sm">${esc(b.nextStep || '')}${b.nextDate ? ` <span class="muted">· ${esc(b.nextDate)}</span>` : ''}</td></tr>`).join('')}</tbody>`
    : `<tbody><tr><td class="muted" style="padding:20px">${S.brands.length ? 'No brands match.' : 'No brands yet. Add one, import messages, or tell Claude about a prospect.'}</td></tr></tbody>`;
}

// ---------- Brand panel ----------
async function openBrand(id) {
  const panel = $('#panel');
  let brand = { name: '', fit: 3, stage: 'Spotted' };
  let messages = [];
  if (id) ({ brand, messages } = await api(`brands/${id}`));
  const opt = (list, cur) => list.map((v) => `<option ${v == cur ? 'selected' : ''}>${v}</option>`).join('');
  const field = (key, label, attrs = '') => `<label>${label}<input name="${key}" value="${esc(brand[key] || '')}" ${attrs}></label>`;

  panel.innerHTML = `
    <div class="panel-head">
      <h2>${id ? esc(brand.name) : 'New brand'}</h2>
      <button class="btn ghost" data-action="close-panel" aria-label="Close">✕</button>
    </div>
    ${id ? `<div class="meta">${status(brand.status)} ${fitDots(brand.fit)} <span>${esc(brand.stage)}</span>
      ${brand.domain ? `<a href="https://${esc(brand.domain)}" target="_blank" rel="noopener">${esc(brand.domain)}</a>` : ''}</div>
      ${brand.reason ? `<div class="reason s-${slug(brand.status)}">${esc(brand.reason)}</div>` : ''}
      <div class="panel-actions">
        <button class="btn primary" data-action="draft" data-name="${esc(brand.name)}">Draft next message</button>
        <button class="btn" data-action="ask" data-prompt="Give me a quick read on ${esc(brand.name)}: where it stands, the best angle, and the next step.">Ask Claude</button>
      </div>` : ''}

    <form id="brand-form">
      <input type="hidden" name="id" value="${esc(brand.id || '')}">
      <div class="form-grid">
        ${field('name', 'Brand', 'required')}
        ${field('category', 'Category')}
        <label>Fit<select name="fit">${opt([5, 4, 3, 2, 1], brand.fit)}</select></label>
        <label>Stage<select name="stage">${opt(S.stages, brand.stage)}</select></label>
        ${field('contactName', 'Contact')}
        ${field('contactEmail', 'Contact email', 'type="email"')}
        ${field('domain', 'Website')}
        ${field('instagram', 'Instagram')}
        ${field('nextStep', 'Next step')}
        ${field('nextDate', 'Due', 'type="date"')}
        <label class="full">Notes<textarea class="field" name="notes">${esc(brand.notes || '')}</textarea></label>
      </div>
      <div class="form-actions">
        ${id ? '<button type="button" class="btn ghost danger" data-action="delete-brand">Delete</button>' : ''}
        <button class="btn primary" type="submit">Save</button>
      </div>
    </form>

    ${id ? `
    <h3>Log a message</h3>
    <form id="msg-form">
      <div class="form-grid">
        <label>Channel<select name="channel">${['email', 'linkedin', 'instagram', 'other'].map((c) => `<option value="${c}">${channelName[c]}</option>`).join('')}</select></label>
        <label>Direction<select name="direction"><option value="out">We sent</option><option value="in">They replied</option></select></label>
        <label class="full">Subject<input name="subject"></label>
        <label class="full">Message<textarea class="field" name="body" required></textarea></label>
      </div>
      <div class="form-actions"><button class="btn" type="submit">Log</button></div>
    </form>

    <h3>Conversation · ${messages.length}</h3>
    <ul class="timeline">${messages.slice().reverse().map((m) => `
      <li class="${m.direction}" data-action="expand">
        <div class="tl-head"><span>${m.direction === 'out' ? 'We sent' : 'They replied'} ${channel(m.channel)}</span>
          <span>${new Date(m.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          <button class="tl-del" data-action="delete-msg" data-id="${m.id}" aria-label="Delete">×</button></span></div>
        ${m.subject ? `<div class="tl-subject">${esc(m.subject)}</div>` : ''}
        <div class="tl-body">${esc(m.body)}</div>
      </li>`).join('') || '<li class="muted">No messages yet.</li>'}</ul>` : ''}`;

  panel.dataset.id = id || '';
  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  $('#scrim').classList.add('open');
  if (!id) $('input[name=name]', panel).focus();
}

function closePanel() {
  $('#panel').classList.remove('open');
  $('#panel').setAttribute('aria-hidden', 'true');
  $('#scrim').classList.remove('open');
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
    const card = document.createElement('div');
    card.className = 'card';
    card.textContent = `Reading ${file.name}…`;
    log.prepend(card);
    try {
      const content = await file.text();
      const r = await api('import', { body: { filename: file.name, content } });
      card.innerHTML = `<strong>${esc(file.name)}</strong> · ${esc(r.kind)}<br>
        ${r.messages} new messages${r.duplicates ? `, ${r.duplicates} already here` : ''}${r.brandsCreated ? `, ${r.brandsCreated} new brands` : ''}${r.brandsUpdated ? `, ${r.brandsUpdated} brands updated` : ''}.
        ${r.brands.length ? `<div class="muted">${r.brands.slice(0, 12).map(esc).join(', ')}${r.brands.length > 12 ? '…' : ''}</div>` : ''}`;
      toast(`${r.kind}: ${r.messages} new messages${r.brandsCreated ? `, ${r.brandsCreated} new brands` : ''}`, 'cyan');
    } catch (err) {
      toast(`Couldn't read ${file.name}`, 'orange');
      card.innerHTML = `<strong>${esc(file.name)}</strong><div class="error">${esc(err.message)}</div>`;
    }
  }
  refresh();
}

// ---------- Events ----------
document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-action], [data-brand], .copy');
  if (!t) return;
  if (t.classList.contains('copy')) {
    const raw = t.closest('.msg').dataset.raw || '';
    await navigator.clipboard.writeText(raw);
    t.textContent = 'Copied';
    setTimeout(() => (t.textContent = 'Copy'), 1200);
    return;
  }
  if (t.dataset.brand && !t.dataset.action) return openBrand(t.dataset.brand);
  const a = t.dataset.action;
  if (a === 'new-chat') { chatId = null; location.hash = '#/chat'; if (currentView() === 'chat') openChat(null); }
  if (a === 'menu') $('#sidebar').classList.toggle('open');
  if (a === 'delete-chat') {
    e.preventDefault();
    await api(`chats/${t.dataset.id}`, { method: 'DELETE' });
    if (t.dataset.id === chatId) { chatId = null; location.hash = '#/chat'; openChat(null); }
    refresh();
  }
  if (a === 'chip') send(t.dataset.prompt);
  if (a === 'draft') { closePanel(); askAbout(`Draft the next message to ${t.dataset.name}. Check their timeline first and pick the best channel.`); }
  if (a === 'ask') { closePanel(); askAbout(t.dataset.prompt); }
  if (a === 'add-brand') openBrand(null);
  if (a === 'close-panel') closePanel();
  if (a === 'filter') { brandFilter = t.dataset.f; renderBrands(); }
  if (a === 'expand') t.classList.toggle('expanded');
  if (a === 'delete-brand') {
    if (!confirm('Delete this brand and all its messages?')) return;
    await api(`brands/${$('#panel').dataset.id}`, { method: 'DELETE' });
    closePanel();
    refresh();
  }
  if (a === 'delete-msg') {
    e.stopPropagation();
    await api(`messages/${t.dataset.id}`, { method: 'DELETE' });
    await refresh();
    openBrand($('#panel').dataset.id);
  }
  if (a === 'save-settings') {
    S.settings = await api('settings', { body: { myNames: $('#set-names').value, myEmails: $('#set-emails').value } });
    t.textContent = 'Saved';
    setTimeout(() => (t.textContent = 'Save'), 1200);
  }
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
});

document.addEventListener('keydown', (e) => {
  if (e.target.id === 'input' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $('#composer').requestSubmit();
  }
  if (e.key === 'Escape') closePanel();
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'input') {
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 240)}px`;
  }
  if (e.target.id === 'brand-search') renderBrands();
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
setInterval(() => { if (!busy && document.visibilityState === 'visible') refresh().catch(() => {}); }, 15000);
