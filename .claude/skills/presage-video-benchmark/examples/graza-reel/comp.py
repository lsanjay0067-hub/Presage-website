import subprocess,json,sys,threading,math,numpy as np,cv2
from multiprocessing import Pool
from grade import grade
W,H,FPS=1080,1920,30
SRC={'a':"/mnt/user-data/uploads/9310e381-583d-4d32-b7e4-4f021b5ab19a/IMG_1688 2.mov",'b':"/mnt/user-data/uploads/8a782068-53e8-4989-9c91-8b8107172499/IMG_1688 3.MOV"}
TM='zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p'
LUT=np.load('lut.npy')
P=json.load(open('plan.json')); PCS=P['pieces']; WT=P['WT']; SC=P['SC']; CUT=P['CUT']; TOT=round(P['T']*FPS)
TL=json.load(open('tl.json')); WIN=TL['WIN']; G30=json.load(open('gaze30.json'))
CHIN_Y=935
def wt(s,w,n=0):
    c=[x[1] for x in WT[s] if x[0].startswith(w)]; return c[n] if len(c)>n else SC[s][0]
def warm(bgr,da=4.5,db=10.0):
    lab=cv2.cvtColor(bgr.astype(np.float32)/255,cv2.COLOR_BGR2Lab); w=np.clip(lab[...,0]/35,0,1)
    lab[...,1]+=da*w; lab[...,2]+=db*w
    return (np.clip(cv2.cvtColor(lab,cv2.COLOR_Lab2BGR),0,1)*255+.5).astype(np.uint8)
def look(fr):
    fr=np.dstack([LUT[c][fr[:,:,c]] for c in range(3)])
    fr=cv2.addWeighted(fr,1.3,cv2.GaussianBlur(fr,(0,0),1.6),-0.3,0)
    return warm(grade(fr,hue=6.5,knee=16.0,comp=0.14,sc=0.118,gam=0.87,lift=0.012,sh=0.09))
def proc(job):
    raw,A=job
    if raw is None: return None
    fr=np.frombuffer(raw,np.uint8).reshape(H,W,3)
    fr=cv2.warpAffine(fr,np.float32(A),(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    return look(fr)
# ---- face clips: sid, piece index within sid, base zoom, punches [(time, extra)]
def piece(sid,i=0): return [p for p in PCS if p['sid']==sid][i]
CL=[('h1',0,1.75,[(wt('h1','saved')-.04,.05),(wt('h1','christmas')-.04,.10)],None),
    ('h2',0,1.86,[],2.62),
    ('h3',0,1.75,[(wt('h3','turned')-.04,.06)],None),
    ('m1',0,1.80,[(wt('m1','part')-.04,.07)],CUT['m1']),
    ('m6',1,1.75,[(wt('m6','brand')-.04,.06)],49.25),
    ('m8',0,1.75,[],None),('m8c',0,1.88,[],None),('m8b',0,1.76,[],CUT['m8b']),
    ('m9',0,1.78,[(wt('m9','but')-.04,.07)],CUT['m9']),
    ('m10',0,1.86,[],None),('m10',1,1.76,[(wt('m10','support')-.04,.06)],None),
    ('c1',0,1.86,[(wt('c1','audit')-.06,.05)],WIN[4][0]+.36)]
def gz(k,ta,tb):
    rows=[r for key,v in G30.items() if key[0]==k for r in v if r[1] is not None and ta<=r[0]<=tb and r[1]<0.47]
    a=np.array([r[4:8] for r in rows]); return np.median(a,0)   # eye x, eye y, eye-chin, face width
clips=[]
for sid,pi,zb,pun,live_end in CL:
    pc=piece(sid,pi); t0=pc['t']; t1=t0+(pc['b']-pc['a'])/pc['sp']
    nxt=[p['t'] for p in PCS if p['t']>t0+1e-6]; seg_end=min(nxt) if nxt else P['T']
    le=min(live_end if live_end else seg_end, seg_end)
    n0=math.ceil(t0*FPS-1e-6); n1=math.ceil(le*FPS-1e-6)
    src0=pc['a']+(n0/FPS-t0)*pc['sp']; src1=pc['a']+(n1/FPS-t0)*pc['sp']
    ex,ey,ec,fw=gz(pc['k'],src0,min(src1,pc['a']+((CUT.get(sid,1e9))-t0)*pc['sp']))
    clips.append(dict(sid=sid,k=pc['k'],sp=pc['sp'],t0=t0,n0=n0,n1=n1,src0=src0,zb=zb,pun=pun,ex=ex,ey=ey,ec=ec))
    print('%-4s frames %d-%d (%.2f-%.2fs) src %.2f-%.2f z %.2f eye(%.0f,%.0f) chin+%.0f'%(sid,n0,n1,n0/FPS,n1/FPS,src0,src1,zb,ex,ey,ec))
def affine(c,t):
    z=c['zb']*(1+.025*min(1,(t-c['t0'])/3.0))
    for at,dz in c['pun']:
        if t>=at: z=c['zb']*(1+dz)*(1+.02*min(1,(t-at)/2.0))
    ex,ey=c['ex'],c['ey']; tx=540; ty=CHIN_Y-z*c['ec']
    tx=min(max(tx,W-(W-ex)*z),ex*z); ty=min(max(ty,H-(H-ey)*z),ey*z)
    return [[z,0,tx-z*ex],[0,z,ty-z*ey]]
def decoder(c):
    return subprocess.Popen(['ffmpeg','-nostdin','-v','error','-ss','%.4f'%c['src0'],'-t','%.3f'%((c['n1']-c['n0'])*c['sp']/FPS+0.4),'-i',SRC[c['k']],'-an','-vf',f"setpts=PTS/{c['sp']},fps={FPS},{TM}",'-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE,bufsize=W*H*3)
def one(c,n):   # single processed frame n of clip c
    src=c['src0']+(n-c['n0'])*c['sp']/FPS
    b=subprocess.run(['ffmpeg','-nostdin','-v','error','-ss','%.4f'%src,'-i',SRC[c['k']],'-frames:v','1','-vf',TM,'-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
    return proc((b,affine(c,n/FPS)))
only=sorted(set(round(float(x)*FPS) for x in sys.argv[2:])) if len(sys.argv)>2 and sys.argv[1]=='st' else None
need=lambda n: only is None or n in only
# which frames need a face at all (card not fully covering)
def face_needed(n):
    t=n/FPS
    for a,b in WIN:
        if a+0.26<=t<b-1e-6: return False
    return True
byn={}
for c in clips:
    for n in range(c['n0'],c['n1']): byn[n]=c
PUSH=(math.ceil(CUT['m9']*FPS-1e-6), [c for c in clips if c['sid']=='m10'][0]['n0'])
print('push frames',PUSH,'total',TOT)
sem=threading.Semaphore(24)
def jobs():
    dec=None; cur=None
    for n in range(TOT):
        c=byn.get(n)
        if c is not cur:
            if dec: dec.stdout.close(); dec.kill(); dec=None
            cur=c
            if c is not None and (only is None or any(c['n0']<=q<c['n1'] for q in only)): dec=decoder(c)
        raw=None
        if dec is not None:
            raw=dec.stdout.read(W*H*3)
            if len(raw)!=W*H*3: raw=None
        sem.acquire()
        if raw is not None and need(n) and face_needed(n): yield (raw,affine(c,n/FPS))
        else: yield (None,None)
    if dec: dec.stdout.close(); dec.kill()
# grain plates
rng=np.random.default_rng(7); GP=[cv2.GaussianBlur(rng.standard_normal((H,W)).astype(np.float32),(0,0),0.75)*1.9 for _ in range(10)]
WTL=(0.45+0.55*np.sin(np.pi*np.arange(256)/255)).astype(np.float32)*0.03*255
def grain(fr,n):
    g=GP[n%10]
    if (n//10)%2: g=g[:,::-1]
    if (n//20)%2: g=g[::-1]
    lum=cv2.cvtColor(fr,cv2.COLOR_BGR2GRAY)
    return np.clip(fr.astype(np.float32)+(g*WTL[lum])[...,None],0,255).astype(np.uint8)
eio=lambda x: 4*x*x*x if x<.5 else 1-(-2*x+2)**3/2
def push(A,B,n):
    a,b=PUSH; acc=np.zeros((H,W,3),np.float32); K=10
    for k in range(K):
        u=min(1,max(0,(n-a+((k+.5)/K-.5)*.6)/(b-a))); off=int(round(eio(u)*W))
        fr=np.empty((H,W,3),np.uint8)
        if off<=0: fr[:]=A
        elif off>=W: fr[:]=B
        else: fr[:,:W-off]=A[:,off:]; fr[:,W-off:]=B[:,:off]
        acc+=fr
    return (acc/K+.5).astype(np.uint8)
def zoomed(fr,s):
    return cv2.warpAffine(fr,np.float32([[s,0,(1-s)*540],[0,s,(1-s)*CHIN_Y]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
if __name__=='__main__':
    open('ovs.txt','w').write(''.join(f"file 'ov{i}.mov'\n" for i in range(4)))
    ov=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-f','concat','-safe','0','-i','ovs.txt','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','bgra','-'],stdout=subprocess.PIPE,bufsize=W*H*4)
    out=None
    if only is None: out=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','16','-maxrate','15M','-bufsize','30M','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','video.mp4'],stdin=subprocess.PIPE)
    cB=[c for c in clips if c['sid']=='m10'][0]; Bf=one(cB,cB['n0']) if (only is None or any(PUSH[0]<=q<PUSH[1] for q in only)) else None
    last=None; lastn=0; black=np.zeros((H,W,3),np.uint8); n=0; miss=0
    with Pool(4) as pool:
        for fr in pool.imap(proc,jobs(),chunksize=1):
            sem.release()
            ob=ov.stdout.read(W*H*4)
            if len(ob)!=W*H*4: miss+=1; ob=bytes(W*H*4)
            if need(n):
                o=np.frombuffer(ob,np.uint8).reshape(H,W,4).copy()
                if o[H-1,0,3]==0 and o[H-2,0,3]==255: o[H-1,0]=o[H-2,0]
                a=o[:,:,3]
                if fr is not None: last=fr; lastn=n
                elif face_needed(n) and last is not None:
                    if PUSH[0]<=n<PUSH[1] and Bf is not None: fr=push(last,Bf,n)
                    else: fr=zoomed(last,1+.0012*(n-lastn))
                if a.min()==255: res=o[:,:,:3]
                else:
                    base=fr if fr is not None else black
                    inv=(255-a).astype(np.uint16)[...,None]
                    res=np.minimum(255,o[:,:,:3].astype(np.uint16)+(base.astype(np.uint16)*inv+127)//255).astype(np.uint8)
                res=grain(res,n)
                if out: out.stdin.write(res.tobytes())
                else: cv2.imwrite('st/st_%06.2f.jpg'%(n/FPS),res,[cv2.IMWRITE_JPEG_QUALITY,90])
            elif fr is not None: last=fr; lastn=n
            n+=1
            if only is None and n%300==0: print('frame',n,flush=True)
    if out: out.stdin.close(); out.wait()
    print('frames',n,'missing overlay frames',miss)
