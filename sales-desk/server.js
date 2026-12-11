// Sales Desk: a local sales dashboard + Claude chat. Runs only on this machine.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { load, save, overview, describe, findBrand, upsertBrand, addMessage, messagesFor, STAGES } from './lib/store.js';
import { importFile } from './lib/importers.js';
import { chat, displayMessages, errorMessage } from './lib/chat.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(here, 'public');
const PORT = Number(process.env.PORT) || 4317;
const HOST = '127.0.0.1';

// Read sales-desk/.env (KEY=value lines) without a dependency.
try {
  for (const line of fs.readFileSync(path.join(here, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch {}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.png': 'image/png', '.woff2': 'font/woff2' };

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
  return {
    ...o,
    stages: STAGES,
    settings: db.settings,
    chats: db.chats.map((c) => ({ id: c.id, title: c.title, updatedAt: c.updatedAt || c.createdAt })),
    connected: Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || fs.existsSync(path.join(os.homedir(), '.config', 'anthropic'))),
  };
}

async function api(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean).slice(1); // after "api"
  const method = req.method;

  if (method === 'GET' && parts[0] === 'state') return json(res, 200, state());

  if (parts[0] === 'brands') {
    const db = load();
    if (method === 'GET' && parts[1]) {
      const b = findBrand(db, parts[1]);
      if (!b) return json(res, 404, { error: 'Not found' });
      return json(res, 200, { brand: describe(db, b), messages: messagesFor(db, b.id) });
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
      save(db);
      return json(res, 200, { ok: true });
    }
  }

  if (parts[0] === 'messages') {
    const db = load();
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

  if (method === 'POST' && parts[0] === 'import') {
    const { filename, content } = await readBody(req);
    const db = load();
    const result = importFile(db, filename || 'pasted.txt', content || '');
    save(db);
    return json(res, 200, result);
  }

  if (method === 'POST' && parts[0] === 'settings') {
    const body = await readBody(req);
    const db = load();
    db.settings = { ...db.settings, myNames: body.myNames ?? db.settings.myNames, myEmails: body.myEmails ?? db.settings.myEmails };
    save(db);
    return json(res, 200, db.settings);
  }

  if (parts[0] === 'chats') {
    const db = load();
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
    if (!res.headersSent) json(res, 400, { error: err.message });
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`\n  Sales Desk is running → http://localhost:${PORT}\n`);
});
