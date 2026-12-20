const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const br=await chromium.launch({args:['--allow-file-access-from-files']}); const p=await br.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>console.log('ERR',e.message)); await p.goto('file://'+__dirname+'/video.html'); await p.evaluate(()=>window.ready);
  const d=await p.evaluate(()=>({WIN,CUES,END,CY})); d.CUES.sort((a,b)=>a[0]-b[0]); fs.writeFileSync('tl.json',JSON.stringify(d)); console.log(d.CUES.length,'cues',(d.CUES.length/d.END).toFixed(2),'per s'); console.log(JSON.stringify(d.WIN));
  let prev=-9; for(const c of d.CUES){ if(c[0]-prev<0.12) console.log('close',prev.toFixed(2),c[0].toFixed(2),c[1]); prev=c[0] }
  await br.close(); })();
