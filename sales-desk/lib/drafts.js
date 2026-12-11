// "Draft with Claude" on a brand: reads everything we know, researches if useful, saves a draft.
import { load, findBrand, describe, messagesFor, draftsFor } from './store.js';
import { runAgent, clientTools, webSearch } from './agent.js';
import { systemPrompt } from './chat.js';

export async function draftFor({ brandId, channel, instruction }, onStep = () => {}) {
  const db = load();
  const brand = findBrand(db, brandId);
  if (!brand) throw new Error('Brand not found');
  const info = describe(db, brand);
  const timeline = messagesFor(db, brand.id).slice(-15).map((m) =>
    `[${m.at.slice(0, 10)} · ${m.channel} · ${m.direction === 'out' ? 'we sent' : 'they sent'}]${m.subject ? ` ${m.subject}:` : ''} ${m.body.slice(0, 1500)}`);

  const facts = {
    name: info.name, category: info.category, fit: info.fit, stage: info.stage, status: info.status,
    contact: info.contactName, email: info.contactEmail, website: info.domain, instagram: info.instagram, linkedin: info.linkedin,
    nextStep: info.nextStep, notes: info.notes,
  };

  const ask = [
    `Write the next message to ${info.name}.`,
    channel ? `Channel: ${channel}.` : 'Pick the best channel from what we have (their reply channel if they replied; otherwise email if we have an address, else LinkedIn or Instagram).',
    instruction ? `Sanjay's note: ${instruction}` : '',
    info.status === 'Your move' ? 'They replied last: answer what they said.' : '',
    info.status === 'Not contacted' ? 'This is the first touch.' : '',
    !timeline.length && (info.domain || info.instagram) ? 'Look at their site or recent posts first so the opener is specific.' : '',
    'Save it with save_draft (include a one-line note on the angle). Then reply with one short line, nothing else.',
    '',
    `Brand: ${JSON.stringify(facts)}`,
    timeline.length ? `Conversation so far:\n${timeline.join('\n')}` : 'No messages yet.',
  ].filter(Boolean).join('\n');

  await runAgent({
    system: systemPrompt(db),
    messages: [{ role: 'user', content: ask }],
    tools: [...clientTools(['save_draft']), webSearch(3)],
    maxSteps: 8,
    onTool: (name) => onStep(name === 'save_draft' ? 'Saving' : 'Researching'),
  });

  const fresh = load();
  return draftsFor(fresh, brand.id)[0] || null;
}
