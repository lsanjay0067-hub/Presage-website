// One set of sales tools, used by the in-app chat and by the MCP server.
import { load, save, overview, describe, findBrand, upsertBrand, addMessage, messagesFor, addDraft, draftsFor, addLead, STAGES, CHANNELS, ago } from './store.js';
import { contextText } from './context.js';

const brandProps = {
  name: { type: 'string', description: 'Brand name' },
  domain: { type: 'string', description: 'Website domain, e.g. brand.com' },
  instagram: { type: 'string', description: 'Instagram handle' },
  linkedin: { type: 'string', description: 'LinkedIn URL' },
  contactName: { type: 'string', description: 'Founder or decision maker' },
  contactEmail: { type: 'string' },
  category: { type: 'string', description: 'What they sell, e.g. skincare, coffee, supplements' },
  fit: { type: 'integer', minimum: 1, maximum: 5, description: 'Prospect fit, 5 = dream client' },
  stage: { type: 'string', enum: STAGES },
  nextStep: { type: 'string', description: 'The next action, in a few words' },
  nextDate: { type: 'string', description: 'When the next action is due, YYYY-MM-DD' },
  notes: { type: 'string', description: 'Research, context, angles' },
};

const short = (b) => ({
  name: b.name, fit: b.fit, stage: b.stage, status: b.status, reason: b.reason || undefined,
  category: b.category || undefined, contact: b.contactName || undefined,
  lastTouch: b.lastTouchAt ? ago(b.lastTouchAt) : 'never', nextStep: b.nextStep || undefined, nextDate: b.nextDate || undefined,
});

export const TOOLS = [
  {
    name: 'pipeline_overview',
    description: 'Headline numbers for the sales pipeline, brands per stage, and the top of the reach-out-now queue. Call this first when asked how sales are going or what to do today.',
    input_schema: { type: 'object', properties: {}, additionalProperties: false },
    run: () => {
      const o = overview(load());
      return { stats: o.stats, byStage: o.byStage, reachOutNow: o.queue.slice(0, 8).map(short) };
    },
  },
  {
    name: 'reach_out_queue',
    description: 'Brands to reach out to as soon as possible, most urgent first, each with the reason: replies waiting on us, overdue next steps, follow-ups due, and high-fit brands never contacted.',
    input_schema: { type: 'object', properties: { limit: { type: 'integer', minimum: 1, maximum: 50 } }, additionalProperties: false },
    run: ({ limit = 10 }) => overview(load()).queue.slice(0, limit).map(short),
  },
  {
    name: 'list_brands',
    description: 'List brands in the pipeline, optionally filtered. Status is one of: Not contacted, Waiting, Follow-up due, Gone cold, Your move, Won, Lost.',
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Text to match in name, category or notes' },
        stage: { type: 'string', enum: STAGES },
        status: { type: 'string' },
        minFit: { type: 'integer', minimum: 1, maximum: 5 },
        channel: { type: 'string', enum: CHANNELS, description: 'Only brands we have talked to on this channel' },
      },
      additionalProperties: false,
    },
    run: ({ query, stage, status, minFit, channel }) => {
      let rows = overview(load()).brands;
      if (query) {
        const q = query.toLowerCase();
        rows = rows.filter((b) => [b.name, b.category, b.notes, b.contactName].some((v) => v && v.toLowerCase().includes(q)));
      }
      if (stage) rows = rows.filter((b) => b.stage === stage);
      if (status) rows = rows.filter((b) => b.status.toLowerCase() === status.toLowerCase());
      if (minFit) rows = rows.filter((b) => Number(b.fit) >= minFit);
      if (channel) rows = rows.filter((b) => b.channels.includes(channel));
      return { count: rows.length, brands: rows.sort((a, b) => b.urgency - a.urgency).slice(0, 60).map(short) };
    },
  },
  {
    name: 'get_brand',
    description: 'Everything about one brand: details, notes, status and the full message timeline across email, LinkedIn and Instagram. Use before drafting any message to them.',
    input_schema: { type: 'object', properties: { brand: { type: 'string', description: 'Brand name, domain or handle' } }, required: ['brand'], additionalProperties: false },
    run: ({ brand }) => {
      const db = load();
      const b = findBrand(db, brand);
      if (!b) return { error: `No brand called "${brand}". Use list_brands to search, or save_brand to add it.` };
      const d = describe(db, b);
      const timeline = messagesFor(db, b.id).slice(-25).map((m) => ({
        when: m.at.slice(0, 10), channel: m.channel, direction: m.direction === 'out' ? 'we sent' : 'they sent', subject: m.subject || undefined, body: m.body.slice(0, 1200),
      }));
      const drafts = draftsFor(db, b.id).map((x) => ({ channel: x.channel, subject: x.subject || undefined, body: x.body, written: x.createdAt.slice(0, 10) }));
      return { ...d, timeline, drafts };
    },
  },
  {
    name: 'save_brand',
    description: 'Add a new brand or update an existing one (matched by name). Only the fields given change. Use for new prospects, fit scores, stage moves, notes and next steps.',
    input_schema: { type: 'object', properties: brandProps, required: ['name'], additionalProperties: false },
    run: (fields) => {
      const db = load();
      const brand = upsertBrand(db, fields);
      save(db);
      return { saved: short(describe(db, brand)) };
    },
  },
  {
    name: 'log_message',
    description: 'Record a message sent to or received from a brand on any channel, so the pipeline knows where every conversation stands. Creates the brand if new.',
    input_schema: {
      type: 'object',
      properties: {
        brand: { type: 'string' },
        channel: { type: 'string', enum: CHANNELS },
        direction: { type: 'string', enum: ['out', 'in'], description: 'out = we sent it, in = they sent it' },
        subject: { type: 'string' },
        body: { type: 'string' },
        date: { type: 'string', description: 'ISO date; defaults to now' },
      },
      required: ['brand', 'channel', 'direction', 'body'],
      additionalProperties: false,
    },
    run: ({ brand, channel, direction, subject, body, date }) => {
      const db = load();
      const b = findBrand(db, brand) || upsertBrand(db, { name: brand });
      const msg = addMessage(db, { brandId: b.id, channel, direction, subject, body, at: date, source: 'claude' });
      save(db);
      return msg ? { logged: true, brand: short(describe(db, b)) } : { logged: false, note: 'Already logged.' };
    },
  },
  {
    name: 'search_messages',
    description: 'Search every logged email, LinkedIn and Instagram message for text.',
    input_schema: { type: 'object', properties: { query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 50 } }, required: ['query'], additionalProperties: false },
    run: ({ query, limit = 15 }) => {
      const db = load();
      const q = query.toLowerCase();
      const names = Object.fromEntries(db.brands.map((b) => [b.id, b.name]));
      return db.messages
        .filter((m) => `${m.subject} ${m.body} ${m.from}`.toLowerCase().includes(q))
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, limit)
        .map((m) => ({ brand: names[m.brandId], when: m.at.slice(0, 10), channel: m.channel, direction: m.direction, subject: m.subject || undefined, excerpt: m.body.slice(0, 300) }));
    },
  },
];

TOOLS.push(
  {
    name: 'save_draft',
    description: 'Save a ready-to-send message for a brand so it appears on their card in Sales Desk. Always use this for any outreach, follow-up or reply you write, then show the text in your answer too. One draft per brand and channel; a new one replaces the old.',
    input_schema: {
      type: 'object',
      properties: {
        brand: { type: 'string' },
        channel: { type: 'string', enum: CHANNELS },
        subject: { type: 'string', description: 'Email subject line; empty for DMs' },
        body: { type: 'string', description: 'The message, ready to paste' },
        note: { type: 'string', description: 'One line: the angle and why, for Sanjay' },
      },
      required: ['brand', 'channel', 'body'],
      additionalProperties: false,
    },
    run: ({ brand, channel, subject, body, note }) => {
      const db = load();
      const b = findBrand(db, brand) || upsertBrand(db, { name: brand });
      const draft = addDraft(db, { brandId: b.id, channel, subject, body, note });
      save(db);
      return { saved: true, brand: b.name, draftId: draft.id };
    },
  },
  {
    name: 'save_lead',
    description: 'Save one high-intent prospect found in public posts (LinkedIn, Upwork, Reddit, X and so on) to the Leads inbox for Sanjay to review. Only for real posts you actually saw, with the real URL.',
    input_schema: {
      type: 'object',
      properties: {
        person: { type: 'string', description: 'Who posted, if known' },
        company: { type: 'string', description: 'Their brand or company' },
        role: { type: 'string', description: 'Founder, CMO, ops lead...' },
        source: { type: 'string', enum: ['linkedin', 'upwork', 'reddit', 'x', 'contra', 'other'] },
        url: { type: 'string', description: 'Link to the post or job' },
        postedAt: { type: 'string', description: 'YYYY-MM-DD the post went up, as shown on the page' },
        quote: { type: 'string', description: 'Their own words showing the need, short' },
        need: { type: 'string', description: 'What they want, in a few words' },
        niche: { type: 'string', description: 'What the brand sells' },
        intent: { type: 'integer', minimum: 1, maximum: 5, description: '5 = asking for exactly this help now; 4 = hiring for it; 3 = clear pain, not asking yet' },
        why: { type: 'string', description: 'Why they fit Presage, one line' },
        opener: { type: 'string', description: 'A first line Sanjay could reply with' },
      },
      required: ['source', 'url', 'quote', 'need', 'intent', 'why'],
      additionalProperties: false,
    },
    run: (lead) => {
      const db = load();
      const saved = addLead(db, lead);
      save(db);
      return saved ? { saved: true, id: saved.id } : { saved: false, note: 'Already in the leads list.' };
    },
  },
  {
    name: 'list_leads',
    description: 'Leads found by the lead finder, newest first. Status is new, saved (added to brands) or dismissed.',
    input_schema: { type: 'object', properties: { status: { type: 'string', enum: ['new', 'saved', 'dismissed'] } }, additionalProperties: false },
    run: ({ status }) => {
      const db = load();
      return db.leads
        .filter((l) => !status || l.status === status)
        .sort((a, b) => b.foundAt.localeCompare(a.foundAt))
        .slice(0, 40)
        .map(({ id, person, company, source, url, postedAt, need, intent, status: st }) => ({ id, person, company, source, url, postedAt, need, intent, status: st }));
    },
  },
  {
    name: 'get_context',
    description: "Presage's sales context: who we are, ideal client, offer, proof, voice rules and lead search focus.",
    input_schema: { type: 'object', properties: {}, additionalProperties: false },
    run: () => contextText(load().context),
  },
);

export async function runTool(name, input) {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return { error: `Unknown tool ${name}` };
  try {
    return await tool.run(input || {});
  } catch (err) {
    return { error: err.message };
  }
}

// Shapes the API wants: the tool list without the run functions.
export const apiTools = () => TOOLS.map(({ run, ...t }) => t);

export const TOOL_LABELS = {
  pipeline_overview: 'Checked the pipeline',
  reach_out_queue: 'Pulled the reach-out queue',
  list_brands: 'Searched brands',
  get_brand: 'Read the brand timeline',
  save_brand: 'Saved the brand',
  log_message: 'Logged the message',
  search_messages: 'Searched messages',
  save_draft: 'Saved the draft',
  save_lead: 'Saved a lead',
  list_leads: 'Checked leads',
  get_context: 'Read the context',
};
