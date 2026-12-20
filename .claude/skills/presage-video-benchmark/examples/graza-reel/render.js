const { chromium } = require('playwright'); const { spawn } = require('child_process');
(async()=>{ const [w,N]=[+process.argv[2],+process.argv[3]], FPS=30, NS=6, SH=0.5;
  const t0a=process.argv[4]!==undefined?+process.argv[4]:null, t1a=process.argv[5]!==undefined?+process.argv[5]:null, outn=process.argv[6]||('ov'+w+'.mov');
  const br=await chromium.launch({args:['--allow-file-access-from-files']}); const p=await br.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>console.log('ERR',e.message)); await p.goto('file://'+__dirname+'/video.html'); await p.evaluate(()=>window.ready);
  const cdp=await p.context().newCDPSession(p); await cdp.send('Emulation.setDefaultBackgroundColorOverride',{color:{r:0,g:0,b:0,a:0}});
  const TOT=Math.round((await p.evaluate(()=>END))*FPS); let a=Math.floor(TOT*w/N), b=Math.floor(TOT*(w+1)/N); if(t0a!==null){a=Math.round(t0a*FPS);b=Math.round(t1a*FPS)}
  const ff=spawn('ffmpeg',['-nostdin','-v','error','-y','-f','image2pipe','-framerate',String(FPS*NS),'-c:v','png','-i','-','-vf',`format=gbrap,premultiply=inplace=1,tmix=frames=${NS},select='not(mod(n+1\\,${NS}))'`,'-fps_mode','passthrough','-c:v','png','-pix_fmt','rgba',outn]);
  ff.stderr.on('data',d=>process.stdout.write('FF '+d));
  let last=null,buf=null,shots=0; const T0=Date.now();
  for(let n=a;n<b;n++){ for(let k=0;k<NS;k++){ const t=Math.max(0,n/FPS+((k+.5)/NS-.5)*SH/FPS); const s=await p.evaluate(t=>rs(t),t);
      if(s!==last||!buf){ const r=await cdp.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true}); buf=Buffer.from(r.data,'base64'); last=s; shots++ }
      if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r)); } }
  ff.stdin.end(); await new Promise(r=>ff.on('close',r)); console.log('done',w,b-a,'frames',shots,'shots',((Date.now()-T0)/1000).toFixed(1)+'s'); await br.close(); })();
