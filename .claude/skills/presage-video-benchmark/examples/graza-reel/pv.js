const { chromium } = require('playwright'); const { execSync } = require('child_process');
(async()=>{ const br=await chromium.launch({args:['--allow-file-access-from-files']}); const p=await br.newPage({viewport:{width:1080,height:1920}});
  p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>{if(m.type()=='error'||m.text().startsWith('img fail'))console.log('CON',m.text())});
  await p.goto('file://'+__dirname+'/video.html'); await p.evaluate(()=>window.ready); await p.addStyleTag({content:'html,body{background:#7b6656 !important}'});
  const name=process.argv[2], ts=process.argv.slice(3).map(Number), files=[];
  for(const t of ts){ try{ await p.evaluate(t=>render(t),t) }catch(e){console.log('RENDER ERR',t,e.message.slice(0,300))} const f='pv/'+name+'_'+t.toFixed(2)+'.jpg'; await p.screenshot({path:f,type:'jpeg',quality:80}); files.push(f) }
  await br.close();
  const cols=Math.min(4,ts.length), rows=Math.ceil(ts.length/cols);
  execSync(`ffmpeg -nostdin -y -loglevel error ${files.map(f=>'-i '+f).join(' ')} -filter_complex "${files.map((f,i)=>`[${i}]scale=480:-1,drawtext=text='${ts[i].toFixed(2)}':x=8:y=8:fontsize=30:fontcolor=red:box=1:boxcolor=white[a${i}]`).join(';')};${files.map((f,i)=>`[a${i}]`).join('')}xstack=inputs=${files.length}:layout=${files.map((f,i)=>`${(i%cols)*480}_${Math.floor(i/cols)*853}`).join('|')}:fill=gray" -frames:v 1 -q:v 3 pv/${name}.jpg`);
})();
