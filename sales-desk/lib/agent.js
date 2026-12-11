// One Claude tool loop shared by the chat, the drafter and the lead finder.
import Anthropic from '@anthropic-ai/sdk';
import { runTool, apiTools } from './tools.js';

export const MODEL = process.env.SALES_DESK_MODEL || 'claude-opus-5-5';

let client = null;
const getClient = () => (client ??= new Anthropic());

export const webSearch = (maxUses) => ({ type: 'web_search_20260318', name: 'web_search', max_uses: maxUses });

// messages: Anthropic message params; grows as the loop runs.
// onAppend(message): called with every message added, so callers can persist.
export async function runAgent({ system, messages, tools, effort = 'medium', maxSteps = 16, onText, onTool, onAppend }) {
  let container;
  let last;
  for (let step = 0; step < maxSteps; step++) {
    const stream = getClient().beta.messages.stream({
      model: MODEL,
      max_tokens: 32000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort },
      cache_control: { type: 'ephemeral' },
      system,
      tools,
      messages,
      ...(container ? { container } : {}),
    });
    if (onText) stream.on('text', onText);
    const message = await stream.finalMessage();
    last = message;
    if (message.container?.id) container = message.container.id;

    const assistant = { role: 'assistant', content: message.content };
    messages.push(assistant);
    onAppend?.(assistant);

    for (const block of message.content) {
      if (block.type === 'server_tool_use') onTool?.(block.name === 'web_search' ? `Searched: ${block.input?.query ?? 'the web'}` : block.name, block);
    }

    if (message.stop_reason === 'refusal') return { message, refused: true };
    if (message.stop_reason === 'pause_turn') continue; // server tools still working

    const calls = message.content.filter((b) => b.type === 'tool_use');
    if (!calls.length) return { message };

    const results = [];
    for (const call of calls) {
      if (message.stop_reason === 'max_tokens') {
        results.push({ type: 'tool_result', tool_use_id: call.id, is_error: true, content: 'Cut off before it finished; not run.' });
        continue;
      }
      onTool?.(call.name, call);
      const result = await runTool(call.name, call.input);
      results.push({ type: 'tool_result', tool_use_id: call.id, content: JSON.stringify(result), ...(result?.error ? { is_error: true } : {}) });
    }
    const user = { role: 'user', content: results };
    messages.push(user);
    onAppend?.(user);
    if (message.stop_reason === 'max_tokens') return { message };
  }
  return { message: last, ranOut: true };
}

export const clientTools = (names) => apiTools().filter((t) => !names || names.includes(t.name));

export function errorMessage(err) {
  if (err instanceof Anthropic.AuthenticationError) return 'Claude could not sign in. Run `ant auth login` or set ANTHROPIC_API_KEY in sales-desk/.env, then restart.';
  if (err instanceof Anthropic.RateLimitError) return 'Rate limited by the API. Try again in a minute.';
  if (err instanceof Anthropic.APIError) return `Claude API error ${err.status ?? ''}: ${err.message}`;
  if (/credentials|apiKey|authToken/i.test(err?.message || '')) return 'No Claude credentials found. Run `ant auth login` or set ANTHROPIC_API_KEY in sales-desk/.env, then restart.';
  return err?.message || String(err);
}
