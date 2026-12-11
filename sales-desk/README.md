# Sales Desk

A private, local sales desk for Presage. One page with:

- **Chat** with Claude about the pipeline: who to reach out to, where every conversation stands, drafting cold emails, DMs and follow-ups. Claude reads and updates the pipeline itself.
- **Today**: who to reach out to now (and why), high prospects, where every email/DM stands per brand, and the pipeline by stage.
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

Tools: `pipeline_overview`, `reach_out_queue`, `list_brands`, `get_brand`, `save_brand`, `log_message`, `search_messages`. The web app picks up changes Claude makes within a few seconds.

## Settings

| Variable | Default | |
|---|---|---|
| `PORT` | `4317` | |
| `SALES_DESK_MODEL` | `claude-opus-5-5` | Model used by the chat |
| `SALES_DESK_DATA` | `sales-desk/data` | Where `desk.json` lives |

Back up or move your pipeline by copying `data/desk.json`.
