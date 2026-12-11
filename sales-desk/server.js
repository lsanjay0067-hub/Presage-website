// Sales Desk: Presage's local sales desk. Runs only on this machine.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { load, save, overview, describe, findBrand, upsertBrand, addMessage, messagesFor, draftsFor, acceptLead, STAGES } from './lib/store.js';
import { importFile } from './lib/importers.js';
import { chat, displayMessages } from './lib/chat.js';
import { errorMessage } from './lib/agent.js';
import { draftFor } from './lib/drafts.js';
import { findLeads, isRunning, startSchedule, nextRun } from './lib/leads.js';
import { CONTEXT_FIELDS, defaultContext } from './lib/context.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(here, 'public');
const PORT = Number(process.env.PORT) || 4317;
const HOST = '127.0.0.1';

// Read sales-desk/.env (KEY=value lines) without a dependency.
try {
  for (const line of fs.readFileSync(path.join(here, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch {}

const hasCredentials = () =>
  Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || fs.existsSync(path.join(os.homedir(), '.config', 'anthropic')));

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };

const json = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};

async function readBody(req, limit = 200 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('File too large');
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

function state() {
  const db = load();
  const o = overview(db);
  const names = Object.fromEntries(db.brands.map((b) => [b.id, b.name]));
  return {
    ...o,
    stages: STAGES,
    settings: db.settings,
    context: { ...defaultContext(), ...db.context },
    contextFields: CONTEXT_FIELDS.map(({ key, label, hint }) => ({ key, label, hint })),
    leads: db.leads.filter((l) => l.status !== 'dismissed').sort((a, b) => b.intent - a.intent || b.foundAt.localeCompare(a.foundAt)).slice(0, 200),
    leadRuns: db.leadRuns.slice(-5).reverse(),
    leadRunning: isRunning(),
    nextLeadRun: nextRun(db),
    drafts: db.drafts.map((d) => ({ ...d, brand: names[d.brandId] })).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    chats: db.chats.map((c) => ({ id: c.id, title: c.title, updatedAt: c.updatedAt || c.createdAt })),
    connected: hasCredentials(),
  };
}

async function api(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean).slice(1); // after "api"
  const method = req.method;
  const db = load();

  if (method === 'GET' && parts[0] === 'state') return json(res, 200, state());

  if (parts[0] === 'brands') {
    if (method === 'GET' && parts[1]) {
      const b = findBrand(db, parts[1]);
      if (!b) return json(res, 404, { error: 'Not found' });
      return json(res, 200, { brand: describe(db, b), messages: messagesFor(db, b.id), drafts: draftsFor(db, b.id) });
    }
    if (method === 'POST') {
      const body = await readBody(req);
      const brand = upsertBrand(db, body, { match: body.id });
      save(db);
      return json(res, 200, { brand: describe(db, brand) });
    }
    if (method === 'DELETE' && parts[1]) {
      db.brands = db.brands.filter((b) => b.id !== parts[1]);
      db.messages = db.messages.filter((m) => m.brandId !== parts[1]);
      db.drafts = db.drafts.filter((d) => d.brandId !== parts[1]);
      save(db);
      return json(res, 200, { ok: true });
    }
  }

  if (parts[0] === 'messages') {
    if (method === 'POST') {
      const body = await readBody(req);
      const brand = findBrand(db, body.brandId || body.brand) || upsertBrand(db, { name: body.brand });
      addMessage(db, { ...body, brandId: brand.id });
      save(db);
      return json(res, 200, { brand: describe(db, brand) });
    }
    if (method === 'DELETE' && parts[1]) {
      db.messages = db.messages.filter((m) => m.id !== parts[1]);
      save(db);
      return json(res, 200, { ok: true });
    }
  }

  // Drafts: write with Claude, edit, discard, mark as sent.
  if (method === 'POST' && parts[0] === 'draft') {
    const body = await readBody(req);
    const draft = await draftFor(body);
    if (!draft) return json(res, 500, { error: 'Claude did not save a draft. Try again or ask in the chat.' });
    return json(res, 200, { draft });
  }
  if (parts[0] === 'drafts' && parts[1]) {
    const draft = db.drafts.find((d) => d.id === parts[1]);
    if (!draft) return json(res, 404, { error: 'Not found' });
    if (method === 'PATCH') {
      const body = await readBody(req);
      if (typeof body.subject === 'string') draft.subject = body.subject;
      if (typeof body.body === 'string') draft.body = body.body;
      save(db);
      return json(res, 200, { draft });
    }
    if (method === 'DELETE') {
      db.drafts = db.drafts.filter((d) => d.id !== draft.id);
      save(db);
      return json(res, 200, { ok: true });
    }
    if (method === 'POST' && parts[2] === 'sent') {
      addMessage(db, { brandId: draft.brandId, channel: draft.channel, direction: 'out', subject: draft.subject, body: draft.body, source: 'draft' });
      db.drafts = db.drafts.filter((d) => d.id !== draft.id);
      const brand = db.brands.find((b) => b.id === draft.brandId);
      if (brand) {
        brand.nextStep = 'Follow up if no reply';
        brand.nextDate = new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10);
      }
      save(db);
      return json(res, 200, { ok: true });
    }
  }

  // Leads
  if (parts[0] === 'leads') {
    if (method === 'POST' && parts[1] === 'run') {
      if (!hasCredentials()) return json(res, 400, { error: 'Sign in to Claude first (ant auth login, or ANTHROPIC_API_KEY in .env).' });
      findLeads({ trigger: 'manual' }).catch((err) => console.log(`  Lead finder failed: ${errorMessage(err)}`));
      return json(res, 200, { started: true });
    }
    const lead = db.leads.find((l) => l.id === parts[1]);
    if (!lead) return json(res, 404, { error: 'Not found' });
    if (method === 'POST' && parts[2] === 'accept') {
      const brand = acceptLead(db, lead.id);
      save(db);
      return json(res, 200, { brand: describe(db, brand) });
    }
    if (method === 'POST' && parts[2] === 'dismiss') {
      lead.status = 'dismissed';
      save(db);
      return json(res, 200, { ok: true });
    }
  }

  if (method === 'POST' && parts[0] === 'context') {
    const body = await readBody(req);
    db.context = Object.fromEntries(CONTEXT_FIELDS.map((f) => [f.key, typeof body[f.key] === 'string' ? body[f.key] : db.context[f.key] ?? f.value]));
    save(db);
    return json(res, 200, { ok: true });
  }

  if (method === 'POST' && parts[0] === 'import') {
    const { filename, content } = await readBody(req);
    const result = importFile(db, filename || 'pasted.txt', content || '');
    save(db);
    return json(res, 200, result);
  }

  if (method === 'POST' && parts[0] === 'settings') {
    const body = await readBody(req);
    for (const key of ['myNames', 'myEmails', 'leadSchedule']) if (typeof body[key] === 'string') db.settings[key] = body[key];
    save(db);
    return json(res, 200, db.settings);
  }

  if (parts[0] === 'chats') {
    if (method === 'GET' && parts[1]) {
      const c = db.chats.find((x) => x.id === parts[1]);
      return c ? json(res, 200, { id: c.id, title: c.title, messages: displayMessages(c) }) : json(res, 404, { error: 'Not found' });
    }
    if (method === 'DELETE' && parts[1]) {
      db.chats = db.chats.filter((c) => c.id !== parts[1]);
      save(db);
      return json(res, 200, { ok: true });
    }
  }

  if (method === 'POST' && parts[0] === 'chat') {
    const body = await readBody(req);
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    const send = (event) => res.write(`data: ${JSON.stringify(event)}\n\n`);
    try {
      await chat({ chatId: body.chatId, text: String(body.text || '').slice(0, 20000) }, send);
    } catch (err) {
      send({ type: 'error', message: errorMessage(err) });
    }
    return res.end();
  }

  json(res, 404, { error: 'Unknown endpoint' });
}

const server = http.createServer(async (req, res) => {
  // Refuse requests from other sites in the browser (local-only tool).
  const origin = req.headers.origin;
  if (origin && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) {
    res.writeHead(403);
    return res.end();
  }
  const url = new URL(req.url, `http://${HOST}`);
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    const file = path.normalize(path.join(PUBLIC, url.pathname === '/' ? 'index.html' : url.pathname));
    if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  } catch (err) {
    if (!res.headersSent) json(res, 400, { error: errorMessage(err) });
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`\n  Sales Desk is running → http://localhost:${PORT}\n`);
  startSchedule(hasCredentials);
});
