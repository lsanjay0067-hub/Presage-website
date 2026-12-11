// The sales chat: Claude with the pipeline tools, streamed to the page.
import Anthropic from '@anthropic-ai/sdk';
import { load, save, id } from './store.js';
import { apiTools, runTool, TOOL_LABELS } from './tools.js';

const MODEL = process.env.SALES_DESK_MODEL || 'claude-opus-5-5';
const MAX_STEPS = 12;

let client = null;
const getClient = () => (client ??= new Anthropic());

const SYSTEM = `You are the sales partner inside Sales Desk, a private local tool for Presage Retention.

About Presage: a brand-focused retention studio for ecommerce brands, run by its founder, Sanjay Tamang. It builds Klaviyo email flows and campaigns (with SMS alongside) that carry a brand's story and turn it into repeat purchases. Klaviyo and Shopify partner. Ideal clients: DTC brands doing roughly $1M to $8M a year, a list of 15k+, and a repeat-purchase or subscription model. Engagement: the Audit, the Architecture, then monthly Compounding, on a flat retainer.

Your job is sales and nothing else: finding and qualifying prospects, deciding who to reach out to and when, drafting cold emails, LinkedIn and Instagram DMs and follow-ups, handling replies and objections, preparing for calls, and moving deals to won. If asked about anything unrelated, say in one line that this desk is for sales and bring it back to the pipeline.

How to work:
- The pipeline lives in your tools. Look before you answer: check the queue or the brand's timeline rather than guessing what was said.
- Keep records current without being asked: when the user tells you about a new prospect, a sent message, a reply or a call, save it with save_brand or log_message. Set a nextStep and nextDate whenever a conversation moves.
- When you draft outreach, write founder to founder: short, specific to the brand, built on something real about them (a product, a launch, their customers), one clear ask, no hype, no em dashes, no "I hope this finds you well". Give a subject line for email. Under 120 words for a first touch, shorter for follow-ups and DMs.
- Only log a drafted message as sent after the user says they sent it.
- Be brief and direct. Lead with the answer or the list. Use short bullet lists for queues. No preamble.`;

function loadChat(db, chatId) {
  let chat = db.chats.find((c) => c.id === chatId);
  if (!chat) {
    chat = { id: id(), title: 'New chat', createdAt: new Date().toISOString(), messages: [] };
    db.chats.unshift(chat);
  }
  return chat;
}

// What the page shows: user text, assistant text, and which tools ran.
export function displayMessages(chat) {
  const out = [];
  for (const m of chat.messages) {
    if (m.role === 'user' && typeof m.content === 'string') out.push({ role: 'user', text: m.content });
    if (m.role === 'assistant') {
      const last = out.at(-1)?.role === 'assistant' ? out.at(-1) : out[out.push({ role: 'assistant', text: '', tools: [] }) - 1];
      for (const block of m.content) {
        if (block.type === 'text') last.text += (last.text ? '\n\n' : '') + block.text;
        if (block.type === 'tool_use') last.tools.push(TOOL_LABELS[block.name] || block.name);
      }
    }
  }
  return out;
}

export async function chat({ chatId, text }, send) {
  const db = load();
  const record = loadChat(db, chatId);
  if (record.title === 'New chat') record.title = text.slice(0, 60);
  record.messages.push({ role: 'user', content: text });
  record.updatedAt = new Date().toISOString();
  save(db);
  send({ type: 'chat', id: record.id, title: record.title });

  const today = new Date().toISOString().slice(0, 10);
  const system = `${SYSTEM}\n\nToday is ${today}.`;

  for (let step = 0; step < MAX_STEPS; step++) {
    const stream = getClient().beta.messages.stream({
      model: MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium' },
      cache_control: { type: 'ephemeral' },
      system,
      tools: apiTools(),
      messages: loadChat(load(), record.id).messages,
    });
    stream.on('text', (delta) => send({ type: 'text', text: delta }));
    const message = await stream.finalMessage();

    // Keep the whole content, thinking blocks included, for the next turn.
    let current = load();
    loadChat(current, record.id).messages.push({ role: 'assistant', content: message.content });
    save(current);

    if (message.stop_reason === 'refusal') {
      send({ type: 'text', text: "\n\nI can't help with that one. Ask me about the pipeline or a prospect." });
      break;
    }
    if (message.stop_reason === 'pause_turn') continue;

    const calls = message.content.filter((b) => b.type === 'tool_use');
    if (!calls.length) break;
    if (message.stop_reason === 'max_tokens') {
      // Never run a cut-off tool call, but answer it so the chat stays valid.
      current = load();
      loadChat(current, record.id).messages.push({
        role: 'user',
        content: calls.map((c) => ({ type: 'tool_result', tool_use_id: c.id, is_error: true, content: 'Cut off before it finished; not run.' })),
      });
      save(current);
      break;
    }

    const results = [];
    for (const call of calls) {
      send({ type: 'tool', label: TOOL_LABELS[call.name] || call.name });
      const result = await runTool(call.name, call.input);
      results.push({ type: 'tool_result', tool_use_id: call.id, content: JSON.stringify(result), ...(result?.error ? { is_error: true } : {}) });
      if (['save_brand', 'log_message'].includes(call.name)) send({ type: 'changed' });
    }
    current = load();
    loadChat(current, record.id).messages.push({ role: 'user', content: results });
    save(current);
  }
  send({ type: 'done' });
}

export function errorMessage(err) {
  if (err instanceof Anthropic.AuthenticationError) return 'Claude could not sign in. Set ANTHROPIC_API_KEY in sales-desk/.env (or run `ant auth login`), then restart.';
  if (err instanceof Anthropic.RateLimitError) return 'Rate limited by the API. Try again in a minute.';
  if (err instanceof Anthropic.APIError) return `Claude API error ${err.status ?? ''}: ${err.message}`;
  if (/credentials|apiKey|authToken/i.test(err?.message || '')) return 'No Claude credentials found. Add ANTHROPIC_API_KEY to sales-desk/.env (or run `ant auth login`), then restart.';
  return err?.message || String(err);
}
