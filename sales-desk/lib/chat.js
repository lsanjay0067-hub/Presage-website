// The sales chat: Claude with the pipeline tools and web search, streamed to the page.
import { load, save, id } from './store.js';
import { TOOL_LABELS } from './tools.js';
import { contextText } from './context.js';
import { runAgent, clientTools, webSearch } from './agent.js';

const RULES = `You are the sales partner inside Sales Desk, Presage's private sales tool. You talk with Sanjay, the founder.

Your job is sales and nothing else: finding and qualifying prospects, deciding who to contact and when, writing cold emails, LinkedIn and Instagram DMs, follow-ups and replies, handling objections, preparing calls, and closing. If asked about anything else, say in one line that this desk is for sales and bring it back to the pipeline.

How you work:
- The pipeline lives in your tools. Look before you answer: check the queue, or read a brand's timeline with get_brand before writing to them.
- Keep records current without being asked: new prospects, sent messages, replies and calls go in with save_brand or log_message. Set a nextStep and nextDate whenever a conversation moves.
- Every message you write for a brand is saved with save_draft so it shows on their card, and also shown in your answer.
- Use web_search to look at a brand's site, products or recent news when it makes a message more specific. Never invent facts, results or names; use only the proof in the context below.
- Only log a message as sent after Sanjay says he sent it.
- Be brief. Lead with the answer. Short lists for queues. No preamble.`;

export const systemPrompt = (db) => `${RULES}\n\n# Presage context\n${contextText(db.context)}\n\nToday is ${new Date().toISOString().slice(0, 10)}.`;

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
      let prev = last.text ? 'gap' : 'text';
      for (const block of m.content) {
        if (block.type === 'text') last.text += (last.text && prev !== 'text' && prev !== 'web_search_tool_result' ? '\n\n' : '') + block.text;
        if (block.type !== 'thinking') prev = block.type;
        if (block.type === 'tool_use') last.tools.push(TOOL_LABELS[block.name] || block.name);
        if (block.type === 'server_tool_use' && block.name === 'web_search') last.tools.push('Searched the web');
      }
    }
  }
  return out;
}

export async function chat({ chatId, text }, send) {
  let db = load();
  const record = loadChat(db, chatId);
  if (record.title === 'New chat') record.title = text.slice(0, 60);
  record.messages.push({ role: 'user', content: text });
  record.updatedAt = new Date().toISOString();
  save(db);
  send({ type: 'chat', id: record.id, title: record.title });

  const messages = [...record.messages];
  const persist = (m) => {
    db = load();
    loadChat(db, record.id).messages.push(m);
    save(db);
  };

  const { refused } = await runAgent({
    system: systemPrompt(db),
    messages,
    tools: [...clientTools(), webSearch(5)],
    onText: (t) => send({ type: 'text', text: t }),
    onTool: (name) => {
      const label = TOOL_LABELS[name] || (name.startsWith('Searched') ? 'Searched the web' : name);
      send({ type: 'tool', label });
      if (['save_brand', 'log_message', 'save_draft', 'save_lead'].includes(name)) send({ type: 'changed', what: name });
    },
    onAppend: persist,
  });
  if (refused) send({ type: 'text', text: "\n\nI can't help with that one. Ask me about the pipeline or a prospect." });
  send({ type: 'done' });
}
