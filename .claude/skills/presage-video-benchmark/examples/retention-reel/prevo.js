const { chromium } = require('playwright');
(async()=>{ const ts=process.argv.slice(2).map(Number);
  const b=await chromium.launch({args:['--allow-file-access-from-files']}); const p=await b.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('file://'+__dirname+'/video.html'); await p.evaluate(()=>window.ready); await p.addStyleTag({content:'body{background:#333 !important}'});
  let i=0; for(const t of ts){ await p.evaluate(t=>render(t),t); await p.screenshot({path:`prev/o_${String(i++).padStart(2,'0')}.jpg`,type:'jpeg',quality:80}); }
  await b.close(); })();
