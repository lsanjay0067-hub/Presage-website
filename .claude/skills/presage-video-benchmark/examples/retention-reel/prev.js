const { chromium } = require('playwright'); const {execSync}=require('child_process');
(async()=>{ const ts=process.argv.slice(2).map(Number);
  const b=await chromium.launch({args:['--allow-file-access-from-files']}); const p=await b.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>{if(m.type()==='error')console.log('C',m.text())});
  await p.goto('file://'+__dirname+'/video.html'); await p.evaluate(()=>window.ready);
  for(const t of ts){ await p.evaluate(t=>render(t),t); const n=t.toFixed(2).padStart(6,'0'); await p.screenshot({path:`prev/o_${n}.png`,omitBackground:true});
    execSync(`ffmpeg -v error -y -ss ${t} -i face_z.mp4 -i prev/o_${n}.png -filter_complex "[0][1]overlay,scale=360:-1" -frames:v 1 prev/f_${n}.jpg`); }
  await b.close(); })();
