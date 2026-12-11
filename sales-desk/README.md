# Sales Desk

A private, local sales desk for Presage. One page with:

- **Chat** with Claude about the pipeline: who to reach out to, where every conversation stands, drafting cold emails, DMs and follow-ups. Claude reads and updates the pipeline itself.
- **Today**: who to reach out to now (and why), drafts ready to send, new leads, and where every conversation stands.
- **Drafts**: Claude writes the next message for any brand from its full history and your context. Edit it in place, copy it, then press *Mark as sent* to log it and set a follow-up in 4 days.
- **Leads**: Claude searches the web for founders who said in the last 7 days that they need retention, email, Klaviyo or CRM help (LinkedIn posts, Upwork jobs, Reddit, X, Contra). Each lead keeps the quote, the link, the date and an intent score. *Add and draft* turns it into a brand with a first message ready.
- **Context**: what Claude knows about Presage (who we are, who we want, the offer, proof, voice, how to hunt). Edit it once and every chat, draft and lead search uses it.
- **Brands**: every prospect with fit (1–5), stage, status, next step and the full timeline across email, LinkedIn and Instagram.
- **Import**: drop in LinkedIn, Instagram and Gmail exports or a CSV.
- **MCP server**: the same pipeline as tools inside Claude Desktop or Claude Code.

Everything is stored in `sales-desk/data/desk.json` on your computer. The server only listens on `localhost`, and the only thing that leaves your machine is the chat you send to Claude.

## Start

Needs Node 18 or newer.

```bash
cd sales-desk
npm install
```

Sign in to Claude for the chat (once):

```bash
ant auth login
```

Or put an API key in `sales-desk/.env` instead (copy `.env.example`): `ANTHROPIC_API_KEY=sk-ant-...`

```bash
npm start
```

Open http://localhost:4317. The dashboard, brands and imports work without signing in; only the chat needs Claude.

## How brands get their status

| Status | Meaning | In “Reach out now”? |
|---|---|---|
| Your move | They replied last | Yes, top |
| Follow-up due | We sent last, 4–10 days ago | Yes |
| Not contacted | Never messaged | Yes if fit 4–5 |
| Gone cold | We sent last, 10+ days ago | Yes if fit 4–5 |
| Waiting | We sent last, under 4 days ago | No |

A next step with a due date that has passed also puts a brand in the queue. Stages move on their own when messages come in (Spotted → Contacted → Replied); move them further by hand or by telling Claude.

## Importing

Set **your names and email addresses** on the Import page first, so Sales Desk knows which messages you sent.

| Source | How to export | File |
|---|---|---|
| LinkedIn | Settings → Data privacy → Get a copy of your data → Messages | `messages.csv` |
| Instagram | Accounts Centre → Download your information → Messages, JSON | `inbox/<thread>/message_1.json` |
| Gmail | Google Takeout → Mail, pick your outreach label | `.mbox` |
| Any mail app | Drag one email out | `.eml` |
| Spreadsheet | Columns `brand` plus any of `domain, instagram, contact, email, fit, stage, category, notes`; add `direction, channel, date, subject, body` to import messages | `.csv` |

Emails are matched to brands by the company domain. Re-importing the same file skips messages that are already there.

## Use it from Claude (MCP)

Sales Desk is also an MCP server, so Claude Desktop or Claude Code can work with the same pipeline, and can combine it with your other connectors (for example: “read my Gmail outreach threads from this week and log them in Sales Desk”).

**Claude Code:**

```bash
claude mcp add sales-desk -- node /full/path/to/sales-desk/mcp.js
```

**Claude Desktop:** Settings → Developer → Edit config, then add:

```json
{
  "mcpServers": {
    "sales-desk": {
      "command": "node",
      "args": ["/full/path/to/sales-desk/mcp.js"]
    }
  }
}
```

Tools: `pipeline_overview`, `reach_out_queue`, `list_brands`, `get_brand`, `save_brand`, `log_message`, `search_messages`, `save_draft`, `save_lead`, `list_leads`, `get_context`. Everything Claude writes through them (drafts, leads, brands, messages) is stored in the desk. The web app picks up changes Claude makes within a few seconds.

## Lead search

- Runs once a day while the app is open (turn it off with the *Search daily* switch on Leads), or any time with *Find leads now*.
- Each run makes up to 25 narrow web searches and saves at most 12 leads. It skips posts older than 7 days, posts with no visible date, people selling the same service, and anyone already in your leads or brands.
- Cost: web search is billed per search on top of tokens, so one run costs a little each day. Turn the daily switch off if you would rather run it by hand.
- Search engines index only part of LinkedIn, so some posts will be missed. Treat the list as a head start, not the whole market, and open each post before reaching out.

## Settings

| Variable | Default | |
|---|---|---|
| `PORT` | `4317` | |
| `SALES_DESK_MODEL` | `claude-opus-5-5` | Model used by the chat |
| `SALES_DESK_DATA` | `sales-desk/data` | Where `desk.json` lives |

Back up or move your pipeline by copying `data/desk.json`.
