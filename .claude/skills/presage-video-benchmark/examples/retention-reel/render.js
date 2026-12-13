const { chromium } = require('playwright'); const { spawn } = require('child_process');
const FPS=60,K=1.3/1.2,N=+require('fs').readFileSync('../grade_d.n','utf8'),W=+process.argv[2],NW=+process.argv[3];
(async()=>{ const a=Math.floor(N*W/NW), b=Math.floor(N*(W+1)/NW);
  const br=await chromium.launch({args:['--allow-file-access-from-files']}); const p=await br.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('file://'+__dirname+'/video.html'); await p.evaluate(()=>window.ready);
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','png','-i','-','-c:v','copy',`ov${W}.mov`],{stdio:['pipe','inherit','inherit']});
  ff.stdin.on('error',e=>console.log('PIPE',e.message));
  for(let i=a;i<b;i++){ await p.evaluate(t=>render(t),(x=>x<32.0?x:(x<56.318974?x+0.141026:x+0.269231))(i/FPS/K)); const buf=await p.screenshot({type:'png',omitBackground:true});
    if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r)); if((i-a)%200===0) console.log(W,'frame',i-a,'/',b-a); }
  ff.stdin.end(); await new Promise(r=>ff.on('close',r)); await br.close(); console.log('done',W,b-a); })();
