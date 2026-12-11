#!/usr/bin/env node
// Sales Desk as an MCP server (stdio), so Claude Desktop or Claude Code can read
// and update the same local pipeline. No dependencies: newline-delimited JSON-RPC.
import readline from 'node:readline';
import { TOOLS, runTool } from './lib/tools.js';

const PROTOCOL = '2025-06-18';
const write = (msg) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...msg }) + '\n');

const rl = readline.createInterface({ input: process.stdin });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    return write({ id: null, error: { code: -32700, message: 'Parse error' } });
  }
  const { id, method, params } = msg;
  if (id === undefined) return; // notifications need no answer

  try {
    if (method === 'initialize') {
      return write({
        id,
        result: {
          protocolVersion: params?.protocolVersion || PROTOCOL,
          capabilities: { tools: {} },
          serverInfo: { name: 'sales-desk', version: '1.0.0' },
          instructions: 'Presage Sales Desk: the local sales pipeline. Use reach_out_queue for who to contact now, get_brand before drafting to a brand, and log_message / save_brand to keep the pipeline current (for example after reading outreach threads in Gmail).',
        },
      });
    }
    if (method === 'ping') return write({ id, result: {} });
    if (method === 'tools/list') {
      return write({ id, result: { tools: TOOLS.map((t) => ({ name: t.name, description: t.description, inputSchema: t.input_schema })) } });
    }
    if (method === 'tools/call') {
      const result = await runTool(params.name, params.arguments);
      return write({ id, result: { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }], isError: Boolean(result?.error) } });
    }
    write({ id, error: { code: -32601, message: `Method not found: ${method}` } });
  } catch (err) {
    write({ id, error: { code: -32603, message: err.message } });
  }
});
