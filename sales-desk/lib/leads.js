// The lead finder: searches public posts for founders asking for retention / email / CRM help.
import { load, save } from './store.js';
import { contextText } from './context.js';
import { runAgent, clientTools, webSearch } from './agent.js';

const DAY = 86400000;
let running = null;

export const isRunning = () => Boolean(running);

function systemFor(db) {
  return `You are the lead finder for Presage, a retention studio. You search the public web for high-intent prospects and save each one with save_lead. You do not write to anyone.

# Presage context
${contextText(db.context)}

# What counts as high intent
Someone who runs or works at an ecommerce / DTC brand (not an agency, freelancer or tool vendor) and who, in the last 7 days, publicly:
- asked for recommendations for an email marketer, Klaviyo expert, retention or lifecycle agency, or CRM help (intent 5)
- posted a job or gig for email / Klaviyo / retention / CRM / lifecycle work on Upwork, Contra, LinkedIn, Wellfound or similar (intent 4-5)
- said their email revenue, flows, repeat rate or LTV is a problem, or they are moving to Klaviyo (intent 3)

# Rules
- Run many narrow searches, not a few broad ones: combine a signal ("looking for klaviyo expert", "hiring email marketing manager", "need help with email flows", "retention marketing agency recommendations", "shopify email marketing freelancer") with a place (site:linkedin.com/posts, site:upwork.com, site:reddit.com/r/shopify, site:reddit.com/r/ecommerce, site:x.com, site:contra.com) and with a niche from the context.
- Today is ${new Date().toISOString().slice(0, 10)}. Only save posts from the last 7 days. Read the date on the result or page; if you cannot see a date, skip it.
- Skip anyone selling these services, anyone outside ecommerce, and big companies with in-house teams.
- Only save what you actually saw, with its real URL and their own words in quote. Never invent people, companies, dates or quotes.
- Prefer fewer, stronger leads. Up to 12 per run.
- When done, reply with one line: how many you saved and the best one.`;
}

export async function findLeads({ trigger = 'manual' } = {}, onStep = () => {}) {
  if (running) return running;
  running = (async () => {
    const db = load();
    const known = db.leads.slice(-150).map((l) => l.url).filter(Boolean);
    const brands = db.brands.map((b) => b.name).slice(-200);
    const before = db.leads.length;
    let searches = 0;
    const started = new Date().toISOString();
    try {
      const { message } = await runAgent({
        system: systemFor(db),
        messages: [{
          role: 'user',
          content: `Find new high-intent leads now.\n\nAlready in the leads list (skip these URLs): ${known.join(', ') || 'none'}\nAlready in our pipeline (skip these brands): ${brands.join(', ') || 'none'}`,
        }],
        tools: [...clientTools(['save_lead']), webSearch(25)],
        effort: 'high',
        maxSteps: 30,
        onTool: (name) => {
          if (name.startsWith('Searched')) searches++;
          onStep(name.startsWith('Searched') ? name : name === 'save_lead' ? 'Saved a lead' : name);
        },
      });
      const after = load();
      const found = after.leads.length - before;
      const summary = message?.content?.filter((b) => b.type === 'text').map((b) => b.text).join('').trim() || '';
      after.leadRuns.push({ at: started, trigger, found, searches, summary: summary.slice(0, 300) });
      after.leadRuns = after.leadRuns.slice(-50);
      save(after);
      return { found, searches, summary };
    } catch (err) {
      const after = load();
      after.leadRuns.push({ at: started, trigger, found: after.leads.length - before, searches, error: err.message });
      save(after);
      throw err;
    } finally {
      running = null;
    }
  })();
  return running;
}

// Daily runs while the app is open.
export function startSchedule(hasCredentials) {
  const tick = async () => {
    const db = load();
    if (db.settings.leadSchedule !== 'daily' || !hasCredentials() || running) return;
    const last = db.leadRuns.at(-1);
    if (last && Date.now() - Date.parse(last.at) < DAY) return;
    try {
      const r = await findLeads({ trigger: 'daily' });
      console.log(`  Lead finder: ${r.found} new leads from ${r.searches} searches`);
    } catch (err) {
      console.log(`  Lead finder failed: ${err.message}`);
    }
  };
  setTimeout(tick, 15000);
  setInterval(tick, 60 * 60 * 1000);
}

export function nextRun(db) {
  if (db.settings.leadSchedule !== 'daily') return null;
  const last = db.leadRuns.at(-1);
  return last ? new Date(Date.parse(last.at) + DAY).toISOString() : new Date().toISOString();
}
