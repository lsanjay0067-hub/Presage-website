// Renders the Presage asset kit.
//   node render_kit.js 3d [jobs.json] [outDir]   -> transparent PNGs from studio3d.html
//   node render_kit.js board [outDir]            -> one PNG per panel of kit_board.html + _all.png
// One-time setup in this folder: npm i three@0.170.0
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'); const path = require('path');
const PORT = 8791, ASSETS = path.join(__dirname, '..');
(async () => {
  const mode = process.argv[2] || '3d';
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ASSETS, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 900));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
  try {
    if (mode === '3d') {
      const jobs = JSON.parse(fs.readFileSync(process.argv[3] || path.join(__dirname, 'jobs3d.json'), 'utf8'));
      const out = process.argv[4] || path.join(__dirname, 'renders'); fs.mkdirSync(out, { recursive: true });
      const p = await b.newPage({ viewport: { width: 1000, height: 1000 } });
      p.on('pageerror', e => console.log('ERR', e.message));
      await p.goto(`http://127.0.0.1:${PORT}/kit/studio3d.html`);
      await p.waitForFunction('window.ready===true', { timeout: 120000 });
      for (const j of jobs) {
        const url = await p.evaluate(o => window.shot(o), j);
        fs.writeFileSync(path.join(out, j.file + '.png'), Buffer.from(url.split(',')[1], 'base64'));
        console.log('rendered', j.file);
      }
    } else {
      const out = process.argv[3] || path.join(__dirname, 'board_out'); fs.mkdirSync(out, { recursive: true });
      const p = await b.newPage({ viewport: { width: 2042, height: 1200 } });
      p.on('pageerror', e => console.log('ERR', e.message));
      await p.goto(`http://127.0.0.1:${PORT}/kit/kit_board.html`);
      await p.waitForFunction('window.ready===true', { timeout: 60000 });
      await p.waitForTimeout(400);
      for (const id of await p.$$eval('.p', els => els.map(e => e.id))) await (await p.$('#' + id)).screenshot({ path: path.join(out, id + '.png') });
      await p.screenshot({ path: path.join(out, '_all.png'), fullPage: true });
      console.log('board written to', out);
    }
  } finally { await b.close(); srv.kill(); }
})();
