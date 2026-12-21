import json,sys,subprocess,os,difflib,re,numpy as np,soundfile as sf
SR=48000
A={k:sf.read(f'../{k}_clean48.wav')[0].astype(np.float32) for k in 'ab'}
WD={k:json.load(open(f'../{k}_w2.json')) for k in 'ab'}
G30=json.load(open('gaze30.json'))
def env(x,h=480):
    n=len(x)//h; return 20*np.log10(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))+1e-9)
EV={k:env(A[k]) for k in 'ab'}; THR={k:np.percentile(EV[k],90)-32 for k in 'ab'}
# id, mode (F face / C card), file, ranges, caption, speed, cutaway source time (video leaves the face here), post pad
S=[
('h1','F','b',[(23.94,26.21)],"One email saved this brand's first Christmas.",1.4,None,.10),
('h2','F','b',[(59.63,63.25)],"They messed up their holiday orders, and that's how you lose your customers.",1.4,62.40,.10),
('h3','F','b',[(92.21,94.45)],"But the email they sent turned things around.",1.4,None,.10),
('e1','C','b',[(129.12,138.00)],"And the email they sent wasn't what you would expect. No big discount, no polished design. It was a plain text email, 835 words,",1.4,None,.04),
('e2','C','b',[(138.64,143.05)],"saying what went wrong, why, and that it was their fault.",1.4,None,.10),
('e3','C','b',[(148.67,150.60)],"It even had typos in it.",1.4,None,.10),
('e4','C','b',[(152.16,155.32)],"The subject line was \u201cLearning from our mistakes.\u201d",1.4,None,.14),
('st','C','b',[(162.89,178.51)],"It went to everyone who'd ordered in the last 60 days. Over 35,000 people. 78% of them opened it, and almost 900 people wrote back. One person even wrote,",1.2,None,.16),
('m1','F','a',[(5.41,7.30)],"But here's the part people miss.",1.2,7.00,.10),
('m2','C','a',[(19.99,21.08)],"Before that email,",1.2,None,.04),
('m3','C','a',[(22.84,31.02)],"their normal emails were already opened by 58% of people. So the apology didn't build the trust. The trust was already there.",1.2,None,.12),
('m4','C','a',[(44.11,47.20)],"They'd been talking to customers like a person from day one.",1.2,None,.10),
('m5','C','a',[(56.77,60.30)],"Their one rule: no buy button at the top of the email, ever.",1.2,None,.14),
('m6','F','a',[(82.43,82.585),(82.865,87.80)],"That's email as a brand channel for stronger retention, for the brands playing the long game.",1.2,None,.10),
('m7','C','a',[(121.90,124.68)],"But most brands only sound like a discount code.",1.2,None,.14),
('m8','F','a',[(158.50,160.40)],"If your emails sound like you every week,",1.2,None,.03),
('m8c','F','a',[(160.90,162.52)],"your customers stay for longer,",1.3,None,.05),
('m8b','F','a',[(174.03,175.33)],"and they forgive when you slip.",1.2,175.22,.10),
('m9','F','a',[(196.46,201.48)],"You don't have to write every single email yourself, but every email should feel and sound like you.",1.2,201.14,.10),
('m10','F','a',[(233.72,235.02),(238.14,241.10)],"And when things are tough, your customers are the ones who support you first.",1.2,None,.10),
('c1','F','a',[(275.80,279.24)],"Comment AUDIT and I'll go through your brand's retention channel for free.",1.2,None,.14)]
SPOV=json.load(open('spov.json')) if os.path.exists('spov.json') else {}
PRE=0.06; MINSIL=30; KEEP=0.075
def norm(w): return re.sub(r"[^a-z0-9%']",'',w.lower().replace('\u2019',"'"))
pieces=[];caps=[];T=0.0;SC={};WT={};CUT={};out=[];PT={}
os.makedirs('pc',exist_ok=True)
for si,(sid,mode,k,rngs,txt,sp,cut,post) in enumerate(S):
    sp=SPOV.get(sid,sp); ev=EV[k];thr=THR[k];keep=[]
    for ri,(on,off) in enumerate(rngs):
        s=on-(PRE if ri==0 else 0);i=int(on*100)+10;endi=int(off*100)-10
        while i<endi:
            if ev[i]<thr:
                j=i
                while j<endi and ev[j]<thr: j+=1
                if (j-i)>=MINSIL: keep.append((s,i/100+KEEP)); s=j/100-KEEP
                i=j
            else: i+=1
        keep.append((s,off+(post if ri==len(rngs)-1 else 0)))
    t0=T;segmap=[]
    for (a,b) in keep:
        x=A[k][int(a*SR):int(b*SR)].copy(); f=min(360,len(x)//4) if sid!='m6' else 200; x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
        fn='pc/%s_%d.wav'%(sid,len(segmap)); sf.write(fn,x,SR)
        y=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',fn,'-af','atempo=%.4f'%sp,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
        y=np.frombuffer(y,np.float32); n=int(round(len(x)/sp))
        y=np.pad(y,(0,max(0,n-len(y))))[:n].copy(); f=min(240,n//4); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); out.append(y)
        pieces.append(dict(sid=sid,mode=mode,k=k,a=a,b=b,t=T,sp=sp)); segmap.append((a,b,T)); T+=n/SR
    SC[sid]=[round(t0,3),round(T,3),mode]; PT[sid]=[round(q[2],3) for q in segmap]
    def m(ts,segmap=segmap,sp=sp):
        for a,b,t in segmap:
            if ts<b: return t+max(0,ts-a)/sp
        return segmap[-1][2]+(segmap[-1][1]-segmap[-1][0])/sp
    ws=[w for w in WD[k] if any(a-0.05<=w['s']<b-0.05 for a,b in keep)]
    WT[sid]=[[norm(w['w']),round(m(w['s']),3)] for w in ws]
    if cut: CUT[sid]=round(m(cut),3)
    # captions: align caption words to recognised words
    cw=txt.split(); cn=[norm(w) for w in cw]; an=[x[0] for x in WT[sid]]; tm=[None]*len(cw)
    for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,cn,an,autojunk=False).get_opcodes():
        if tag=='equal':
            for d in range(i2-i1): tm[i1+d]=WT[sid][j1+d][1]
    known=[(i,v) for i,v in enumerate(tm) if v is not None]
    if not known: known=[(0,t0)]
    for i in range(len(cw)):
        if tm[i] is None:
            pv=[q for q in known if q[0]<i]; nx=[q for q in known if q[0]>i]
            if pv and nx: tm[i]=pv[-1][1]+(nx[0][1]-pv[-1][1])*(i-pv[-1][0])/(nx[0][0]-pv[-1][0])
            elif pv: tm[i]=min(T-0.2,pv[-1][1]+0.22*(i-pv[-1][0]))
            else: tm[i]=max(t0,nx[0][1]-0.22*(nx[0][0]-i))
    cur=[];st=None;n=len(cw)
    for i,wd in enumerate(cw):
        if st is None: st=tm[i]-0.04
        cur.append(wd); c=wd.rstrip('\u201d')[-1]
        sent=c in '.?!'; nxt=i+1<n and cw[i+1].rstrip('\u201d')[-1] in '.?!'
        if len(cur)==2 and nxt and len(' '.join(cur+[cw[i+1]]))<=20 and not sent: continue
        if sent or len(cur)>=3 or (c in ',:' and len(cur)>=2) or len(' '.join(cur))>=15 or i==n-1:
            caps.append([round(st,3),round(tm[i+1]-0.04 if i+1<n else T-0.04,3),' '.join(cur),sid]); cur=[];st=None
for p_,q_ in zip(caps,caps[1:]):
    if q_[0]-p_[1]<.3: p_[1]=q_[0]
caps[0][0]=0.0
TAIL=0.85; out.append(np.zeros(int(TAIL*SR),np.float32)); T+=TAIL; SC['c1'][1]=round(T,3)
aud=np.concatenate(out); sf.write('cut.wav',aud,SR)
print('total %.2f'%T)
for p in pieces: print(p['sid'],p['mode'],'%.2f-%.2f t=%.2f sp=%.2f'%(p['a'],p['b'],p['t'],p['sp']))
for k,v in WT.items(): print(k,'%.2f-%.2f'%tuple(SC[k][:2]),' '.join('%s@%.2f'%(a,b) for a,b in v))
print('CUT',CUT)
for c in caps: print('%.2f-%.2f %s'%(c[0],c[1],c[2]))
json.dump(dict(pieces=pieces,caps=caps,T=T,SC=SC,WT=WT,CUT=CUT,PT=PT),open('plan.json','w'))
open('data.js','w').write('const DUR=%r,SC=%s,WT=%s,CAPS=%s,CUT=%s,PT=%s;'%(round(T,3),json.dumps(SC),json.dumps(WT),json.dumps(caps),json.dumps(CUT),json.dumps(PT)))
