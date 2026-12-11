// Local data store: one JSON file on disk, nothing leaves the machine.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = process.env.SALES_DESK_DATA || path.join(here, '..', 'data');
const FILE = path.join(DATA_DIR, 'desk.json');

export const STAGES = ['Spotted', 'Researched', 'Contacted', 'Replied', 'Call booked', 'Proposal', 'Won', 'Lost'];
export const CHANNELS = ['email', 'linkedin', 'instagram', 'other'];
const DAY = 86400000;
const CHANNEL_NAMES = { email: 'email', linkedin: 'LinkedIn', instagram: 'Instagram', other: 'message' };

const empty = () => ({ brands: [], messages: [], drafts: [], leads: [], leadRuns: [], chats: [], context: {}, settings: { myNames: '', myEmails: '', leadSchedule: 'daily' } });

let cache = null;
let cacheMtime = 0;

export function load() {
  try {
    const stat = fs.statSync(FILE);
    // Re-read when another process (the MCP server) wrote the file.
    if (!cache || stat.mtimeMs !== cacheMtime) {
      const base = empty();
      const disk = JSON.parse(fs.readFileSync(FILE, 'utf8'));
      cache = { ...base, ...disk, settings: { ...base.settings, ...disk.settings } };
      cacheMtime = stat.mtimeMs;
    }
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    if (!cache) cache = empty();
  }
  return cache;
}

export function save(db = cache) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, FILE);
  cache = db;
  cacheMtime = fs.statSync(FILE).mtimeMs;
}

export const id = () => crypto.randomUUID().slice(0, 8);
const norm = (s) => String(s || '').toLowerCase().replace(/^@/, '').replace(/^www\./, '').replace(/[^a-z0-9]/g, '');

export function findBrand(db, query) {
  const q = norm(query);
  if (!q) return null;
  return (
    db.brands.find((b) => b.id === query) ||
    db.brands.find((b) => norm(b.name) === q) ||
    db.brands.find((b) => [b.domain, b.instagram, b.linkedin, b.contactEmail, b.contactName].some((v) => v && norm(v) === q)) ||
    db.brands.find((b) => b.domain && norm(b.domain.split('.')[0]) === q) ||
    null
  );
}

const BRAND_FIELDS = ['name', 'domain', 'instagram', 'linkedin', 'contactName', 'contactEmail', 'category', 'fit', 'stage', 'nextStep', 'nextDate', 'notes'];

export function upsertBrand(db, fields, { match } = {}) {
  let brand = findBrand(db, match || fields.id || fields.name);
  const now = new Date().toISOString();
  if (!brand) {
    if (!fields.name) throw new Error('A new brand needs a name.');
    brand = { id: id(), name: fields.name, fit: 3, stage: 'Spotted', createdAt: now };
    db.brands.push(brand);
  }
  for (const key of BRAND_FIELDS) {
    if (fields[key] === undefined || fields[key] === null) continue;
    let value = fields[key];
    if (key === 'fit') value = Math.max(1, Math.min(5, Number(value) || 3));
    if (key === 'stage' && !STAGES.includes(value)) {
      value = STAGES.find((s) => s.toLowerCase() === String(value).toLowerCase()) || brand.stage;
    }
    brand[key] = typeof value === 'string' ? value.trim() : value;
  }
  brand.updatedAt = now;
  return brand;
}

export function addMessage(db, msg) {
  const at = msg.at ? new Date(msg.at) : new Date();
  const record = {
    id: id(),
    brandId: msg.brandId,
    channel: CHANNELS.includes(msg.channel) ? msg.channel : 'other',
    direction: msg.direction === 'in' ? 'in' : 'out',
    at: isNaN(at) ? new Date().toISOString() : at.toISOString(),
    from: msg.from || '',
    to: msg.to || '',
    subject: (msg.subject || '').slice(0, 300),
    body: (msg.body || '').slice(0, 8000),
    source: msg.source || 'manual',
  };
  // Skip exact duplicates so re-importing the same export is safe.
  const dupe = db.messages.find(
    (m) => m.brandId === record.brandId && m.at === record.at && m.direction === record.direction && m.body.slice(0, 200) === record.body.slice(0, 200),
  );
  if (dupe) return null;
  db.messages.push(record);

  // Move early-stage brands forward on their own.
  const brand = db.brands.find((b) => b.id === record.brandId);
  if (brand) {
    const rank = STAGES.indexOf(brand.stage);
    if (record.direction === 'out' && rank < 2) brand.stage = 'Contacted';
    if (record.direction === 'in' && rank < 3) brand.stage = 'Replied';
  }
  return record;
}

export function messagesFor(db, brandId) {
  return db.messages.filter((m) => m.brandId === brandId).sort((a, b) => a.at.localeCompare(b.at));
}

// Where a brand stands, and how urgently it needs us.
export function describe(db, brand, now = Date.now()) {
  const msgs = messagesFor(db, brand.id);
  const outs = msgs.filter((m) => m.direction === 'out');
  const ins = msgs.filter((m) => m.direction === 'in');
  const lastOut = outs.at(-1);
  const lastIn = ins.at(-1);
  const last = msgs.at(-1);
  const daysSinceOut = lastOut ? Math.floor((now - Date.parse(lastOut.at)) / DAY) : null;
  const closed = brand.stage === 'Won' || brand.stage === 'Lost';
  const fit = Number(brand.fit) || 3;

  let status;
  if (closed) status = brand.stage;
  else if (lastIn && (!lastOut || lastIn.at > lastOut.at)) status = 'Your move';
  else if (!lastOut) status = 'Not contacted';
  else if (daysSinceOut < 4) status = 'Waiting';
  else if (daysSinceOut <= 10) status = 'Follow-up due';
  else status = 'Gone cold';

  let urgency = 0;
  let reason = '';
  const overdue = brand.nextDate && Date.parse(brand.nextDate) <= now;
  if (!closed) {
    if (status === 'Your move') {
      urgency = 100 + fit;
      reason = `They replied ${ago(lastIn.at, now)} on ${CHANNEL_NAMES[lastIn.channel]}. Answer them.`;
    } else if (overdue) {
      urgency = 80 + fit * 2;
      reason = `Planned: ${brand.nextStep || 'next step'} (due ${brand.nextDate}).`;
    } else if (status === 'Follow-up due') {
      urgency = 55 + fit * 5;
      reason = `Last ${CHANNEL_NAMES[lastOut.channel]} ${daysSinceOut} days ago, no reply. Follow up.`;
    } else if (status === 'Not contacted' && fit >= 4) {
      urgency = 45 + fit * 5;
      reason = `Fit ${fit}/5 and never contacted. Open the conversation.`;
    } else if (status === 'Gone cold' && fit >= 4) {
      urgency = 35 + fit * 3;
      reason = `High fit, quiet for ${daysSinceOut} days. Try a new angle or channel.`;
    } else if (status === 'Gone cold') {
      urgency = 15 + fit * 3;
      reason = `Quiet for ${daysSinceOut} days.`;
    } else if (status === 'Not contacted') {
      urgency = 10 + fit * 3;
      reason = 'Not contacted yet.';
    }
  }

  return {
    ...brand,
    status,
    urgency,
    reason,
    touches: outs.length,
    replies: ins.length,
    emailsSent: outs.filter((m) => m.channel === 'email').length,
    lastOutAt: lastOut?.at || null,
    lastOutChannel: lastOut?.channel || null,
    lastInAt: lastIn?.at || null,
    lastTouchAt: last?.at || null,
    channels: [...new Set(msgs.map((m) => m.channel))],
  };
}

export function ago(iso, now = Date.now()) {
  const d = Math.floor((now - Date.parse(iso)) / DAY);
  if (d <= 0) return 'today';
  if (d === 1) return 'yesterday';
  if (d < 30) return `${d} days ago`;
  return `${Math.floor(d / 30)} mo ago`;
}

export function overview(db, now = Date.now()) {
  const brands = db.brands.map((b) => describe(db, b, now));
  const open = brands.filter((b) => b.stage !== 'Won' && b.stage !== 'Lost');
  const weekAgo = new Date(now - 7 * DAY).toISOString();
  const queue = open.filter((b) => b.urgency >= 40).sort((a, b) => b.urgency - a.urgency);
  return {
    brands,
    queue,
    high: open.filter((b) => Number(b.fit) >= 4).sort((a, b) => b.fit - a.fit || b.urgency - a.urgency),
    stats: {
      open: open.length,
      high: open.filter((b) => Number(b.fit) >= 4).length,
      asap: queue.length,
      waiting: open.filter((b) => b.status === 'Waiting' || b.status === 'Follow-up due').length,
      yourMove: open.filter((b) => b.status === 'Your move').length,
      sentThisWeek: db.messages.filter((m) => m.direction === 'out' && m.at >= weekAgo).length,
      repliesThisWeek: db.messages.filter((m) => m.direction === 'in' && m.at >= weekAgo).length,
      won: brands.filter((b) => b.stage === 'Won').length,
      newLeads: (db.leads || []).filter((l) => l.status === 'new').length,
      drafts: (db.drafts || []).length,
    },
    byStage: Object.fromEntries(STAGES.map((s) => [s, brands.filter((b) => b.stage === s).length])),
  };
}

// ---------- Drafts ----------
export function addDraft(db, { brandId, channel, subject, body, note }) {
  const draft = {
    id: id(), brandId, channel: CHANNELS.includes(channel) ? channel : 'email',
    subject: (subject || '').trim(), body: (body || '').trim(), note: (note || '').trim(), createdAt: new Date().toISOString(),
  };
  // One live draft per brand and channel: a new one replaces the old.
  db.drafts = db.drafts.filter((d) => !(d.brandId === brandId && d.channel === draft.channel));
  db.drafts.push(draft);
  return draft;
}

export const draftsFor = (db, brandId) => db.drafts.filter((d) => d.brandId === brandId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

// ---------- Leads ----------
const urlKey = (u) => String(u || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/$/, '');

export function addLead(db, lead) {
  const key = urlKey(lead.url);
  const companyKey = norm(lead.company);
  if (key && db.leads.some((l) => urlKey(l.url) === key)) return null;
  if (companyKey && db.leads.some((l) => norm(l.company) === companyKey && l.status !== 'dismissed' && Date.now() - Date.parse(l.foundAt) < 14 * DAY)) return null;
  const record = {
    id: id(),
    person: lead.person || '', company: lead.company || '', role: lead.role || '',
    source: lead.source || 'other', url: lead.url || '', postedAt: lead.postedAt || '',
    quote: (lead.quote || '').slice(0, 600), need: lead.need || '', niche: lead.niche || '',
    intent: Math.max(1, Math.min(5, Number(lead.intent) || 3)), why: lead.why || '', opener: lead.opener || '',
    status: 'new', foundAt: new Date().toISOString(),
  };
  db.leads.push(record);
  return record;
}

const SOURCE_NAMES = { linkedin: 'LinkedIn', upwork: 'Upwork', reddit: 'Reddit', x: 'X', contra: 'Contra', other: 'online' };

export function acceptLead(db, leadId) {
  const lead = db.leads.find((l) => l.id === leadId);
  if (!lead) throw new Error('Lead not found');
  const brand = upsertBrand(db, {
    name: lead.company || lead.person,
    contactName: lead.person || undefined,
    category: lead.niche || undefined,
    fit: Math.max(3, lead.intent),
    nextStep: `Reply to their ${SOURCE_NAMES[lead.source] || 'online'} post`,
    nextDate: new Date().toISOString().slice(0, 10),
    notes: [`Lead from ${lead.source}${lead.postedAt ? ` (posted ${lead.postedAt})` : ''}: ${lead.url}`, lead.quote && `They said: "${lead.quote}"`, lead.need && `Need: ${lead.need}`, lead.why && `Why it fits: ${lead.why}`].filter(Boolean).join('\n'),
  });
  lead.status = 'saved';
  lead.brandId = brand.id;
  return brand;
}
