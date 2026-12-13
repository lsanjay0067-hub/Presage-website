import json, subprocess
e=json.load(open('edl_voice.json')); s=json.load(open('sync.json')); F=60
parts=[]; tot=0
for i,c in enumerate(e):
    n0,n1=round(c['out_in']*F),round(c['out_out']*F); N=n1-n0; tot+=N
    vs=c['src_in']+s['a']+s['b']*c['src_in']+(n0/F-c['out_in'])
    st=vs-1/(2*F); c['v_in']=round(vs,4); c['frames']=N
    parts.append(f"[g{i}]trim=start={st:.5f}:end={st+N/F:.5f},setpts=PTS-STARTPTS[v{i}]")
n=len(e)
fc=f"[0:v]fps={F},split={n}"+''.join(f"[g{i}]" for i in range(n))+";"+";".join(parts)+";"+''.join(f"[v{i}]" for i in range(n))+f"concat=n={n}:v=1:a=0[v]"
open('fc.txt','w').write(fc); json.dump(e,open('edl_av.json','w'),indent=1); print('frames',tot,'=',tot/F,'s')
subprocess.run(['ffmpeg','-v','error','-y','-i','in/video.mp4','-i','voice_cut.wav','-filter_complex_script','fc.txt','-map','[v]','-map','1:a',
  '-c:v','libx264','-crf','14','-preset','slow','-pix_fmt','yuv420p','-r',str(F),'-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart','cut_av.mp4'],check=True)
