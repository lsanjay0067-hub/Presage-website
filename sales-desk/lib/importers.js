// Turn platform exports into messages tied to brands.
//   LinkedIn:  Settings > Data privacy > Get a copy of your data > Messages  -> messages.csv
//   Instagram: Accounts Centre > Download your information > Messages (JSON) -> inbox/<thread>/message_1.json
//   Email:     Gmail Takeout (.mbox), a single .eml, or any CSV with brand/direction/date/subject/body columns
import { upsertBrand, addMessage, findBrand } from './store.js';

const FREE_MAIL = new Set(['gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'icloud.com', 'me.com', 'live.com', 'proton.me', 'protonmail.com', 'aol.com']);

const list = (s) => String(s || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((v) => v !== '')) rows.push(row);
  const header = (rows.shift() || []).map((h) => h.trim().toLowerCase());
  return rows.map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? '').trim()])));
}

function brandFor(db, { name, domain, instagram, linkedin, contactName, contactEmail }) {
  const existing =
    findBrand(db, domain) || findBrand(db, instagram) || findBrand(db, contactEmail) || findBrand(db, contactName) || findBrand(db, name);
  if (existing) {
    // Fill gaps without overwriting what the user typed.
    for (const [k, v] of Object.entries({ domain, instagram, linkedin, contactName, contactEmail })) {
      if (v && !existing[k]) existing[k] = v;
    }
    return { brand: existing, created: false };
  }
  const brand = upsertBrand(db, { name: name || domain || instagram || contactName, domain, instagram, linkedin, contactName, contactEmail });
  return { brand, created: true };
}

function tally() {
  return { messages: 0, skipped: 0, brandsCreated: 0, brands: new Set() };
}

function push(db, t, who, msg) {
  const { brand, created } = brandFor(db, who);
  if (created) t.brandsCreated++;
  t.brands.add(brand.name);
  if (addMessage(db, { ...msg, brandId: brand.id })) t.messages++;
  else t.skipped++;
}

function finish(t, kind) {
  return { kind, messages: t.messages, duplicates: t.skipped, brandsCreated: t.brandsCreated, brands: [...t.brands].slice(0, 50) };
}

// ---------- LinkedIn ----------
export function importLinkedIn(db, text) {
  const me = list(db.settings.myNames);
  const t = tally();
  for (const r of parseCsv(text)) {
    const body = r.content || r.body || '';
    if (!body || !r.from) continue;
    const fromMe = me.includes(r.from.toLowerCase());
    const other = fromMe ? (r.to || '').split(',')[0].trim() : r.from;
    if (!other) continue;
    push(db, t, { name: other, contactName: other, linkedin: fromMe ? r['recipient profile urls'] : r['sender profile url'] }, {
      channel: 'linkedin', direction: fromMe ? 'out' : 'in', at: r.date, from: r.from, to: r.to, subject: r.subject, body, source: 'linkedin',
    });
  }
  return finish(t, 'LinkedIn');
}

// ---------- Instagram ----------
const fixMojibake = (s) => {
  try { return Buffer.from(String(s), 'latin1').toString('utf8'); } catch { return String(s); }
};

export function importInstagram(db, text) {
  const me = list(db.settings.myNames);
  const data = JSON.parse(text);
  const threads = Array.isArray(data) ? data : [data];
  const t = tally();
  for (const thread of threads) {
    const participants = (thread.participants || []).map((p) => fixMojibake(p.name));
    const other = participants.find((p) => !me.includes(p.toLowerCase())) || fixMojibake(thread.title || participants[0] || 'Instagram contact');
    for (const m of thread.messages || []) {
      if (!m.content) continue;
      const sender = fixMojibake(m.sender_name || '');
      const fromMe = me.length ? me.includes(sender.toLowerCase()) : sender !== other;
      push(db, t, { name: fixMojibake(thread.title) || other, instagram: other }, {
        channel: 'instagram', direction: fromMe ? 'out' : 'in', at: new Date(m.timestamp_ms).toISOString(), from: sender, body: fixMojibake(m.content), source: 'instagram',
      });
    }
  }
  return finish(t, 'Instagram');
}

// ---------- Email ----------
function decodeWords(s) {
  return String(s || '').replace(/=\?([^?]+)\?([bqBQ])\?([^?]*)\?=/g, (_, charset, enc, data) => {
    try {
      const buf = enc.toUpperCase() === 'B'
        ? Buffer.from(data, 'base64')
        : Buffer.from(data.replace(/_/g, ' ').replace(/=([0-9A-F]{2})/gi, (__, h) => String.fromCharCode(parseInt(h, 16))), 'latin1');
      return buf.toString(/utf-?8/i.test(charset) ? 'utf8' : 'latin1');
    } catch { return data; }
  });
}

function splitHead(raw) {
  const idx = raw.search(/\r?\n\r?\n/);
  const head = idx === -1 ? raw : raw.slice(0, idx);
  const body = idx === -1 ? '' : raw.slice(idx).replace(/^\r?\n\r?\n/, '');
  const headers = {};
  for (const line of head.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/)) {
    const m = line.match(/^([\w-]+):\s*(.*)$/);
    if (m) headers[m[1].toLowerCase()] ??= m[2];
  }
  return { headers, body };
}

function decodeBody(body, encoding) {
  encoding = (encoding || '').toLowerCase();
  if (encoding.includes('base64')) return Buffer.from(body.replace(/\s+/g, ''), 'base64').toString('utf8');
  if (encoding.includes('quoted-printable')) {
    const bytes = body.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
    return Buffer.from(bytes, 'latin1').toString('utf8');
  }
  return body;
}

function textOf(headers, body) {
  const type = headers['content-type'] || 'text/plain';
  const boundary = type.match(/boundary="?([^";]+)"?/i)?.[1];
  if (boundary) {
    const parts = body.split(`--${boundary}`).slice(1).map((p) => splitHead(p.replace(/^\r?\n/, '')));
    const plain = parts.map((p) => textOf(p.headers, p.body)).find((x) => x.trim());
    return plain || '';
  }
  const decoded = decodeBody(body, headers['content-transfer-encoding']);
  if (/text\/html/i.test(type)) return decoded.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
  if (/text\//i.test(type)) return decoded;
  return '';
}

const addr = (s) => (String(s || '').match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [''])[0].toLowerCase();
const displayName = (s) => decodeWords(String(s || '').replace(/<[^>]*>/, '').replace(/"/g, '').trim());

// Drop the quoted thread under a reply so the timeline stays readable.
const trimQuoted = (s) => s.split(/\r?\n(?:On .{5,200}wrote:|-{2,} ?Original Message|From: .+\r?\nSent: )/)[0].replace(/\r?\n>.*$/gm, '').replace(/\n{3,}/g, '\n\n').trim();

export function importEmail(db, text) {
  const myEmails = list(db.settings.myEmails);
  const t = tally();
  const raws = /^From .*\r?\n/m.test(text.slice(0, 2000)) ? text.split(/^From .*\r?\n/m).filter((x) => x.trim()) : [text];
  for (const raw of raws) {
    const { headers, body } = splitHead(raw);
    if (!headers.from) continue;
    const from = addr(headers.from);
    const to = addr(headers.to);
    const fromMe = myEmails.length ? myEmails.includes(from) : false;
    const other = fromMe ? to : from;
    const otherHeader = fromMe ? headers.to : headers.from;
    if (!other) continue;
    const domain = other.split('@')[1];
    const company = FREE_MAIL.has(domain) ? null : domain;
    const name = company ? company.split('.')[0].replace(/^./, (c) => c.toUpperCase()) : displayName(otherHeader) || other;
    push(db, t, { name, domain: company || undefined, contactName: displayName(otherHeader) || undefined, contactEmail: other }, {
      channel: 'email', direction: fromMe ? 'out' : 'in', at: headers.date, from, to, subject: decodeWords(headers.subject), body: trimQuoted(textOf(headers, body)), source: 'email',
    });
  }
  return finish(t, 'Email');
}

// ---------- Generic CSV (brands or messages) ----------
export function importGenericCsv(db, text) {
  const rows = parseCsv(text);
  const t = tally();
  let brandsOnly = 0;
  for (const r of rows) {
    const name = r.brand || r.company || r.name;
    if (!name) continue;
    const who = { name, domain: r.domain || r.website, instagram: r.instagram, contactName: r.contact, contactEmail: r.email };
    if (r.body || r.message || r.content) {
      push(db, t, who, {
        channel: (r.channel || 'email').toLowerCase(), direction: /^in/i.test(r.direction) ? 'in' : 'out', at: r.date, subject: r.subject, body: r.body || r.message || r.content, source: 'csv',
      });
    } else {
      const { created, brand } = brandFor(db, who);
      upsertBrand(db, { fit: r.fit, stage: r.stage, category: r.category, notes: r.notes, nextStep: r['next step'] || r.nextstep }, { match: brand.id });
      if (created) t.brandsCreated++;
      t.brands.add(brand.name);
      brandsOnly++;
    }
  }
  return { ...finish(t, 'CSV'), brandsUpdated: brandsOnly };
}

export function importFile(db, filename, text) {
  const name = filename.toLowerCase();
  if (name.endsWith('.json')) return importInstagram(db, text);
  if (name.endsWith('.mbox') || name.endsWith('.eml') || /^(From |Return-Path:|Received:|Delivered-To:|MIME-Version:)/m.test(text.slice(0, 500))) return importEmail(db, text);
  if (name.endsWith('.csv')) {
    const header = text.slice(0, 400).toLowerCase();
    if (header.includes('conversation id') || header.includes('sender profile url')) return importLinkedIn(db, text);
    return importGenericCsv(db, text);
  }
  throw new Error(`Not sure how to read ${filename}. Use LinkedIn messages.csv, Instagram message_1.json, .mbox/.eml, or a CSV.`);
}
