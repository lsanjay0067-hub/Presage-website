import json,subprocess,numpy as np,soundfile as sf
from scipy import signal
SR=48000
TL=json.load(open('tl.json')); P=json.load(open('plan.json')); T=P['T']; CUT=P['CUT']; SC=P['SC']
def ld(path,norm=True):
    x,sr=sf.read(path); x=x.mean(1) if x.ndim>1 else x
    if sr!=SR: x=signal.resample_poly(x,SR,sr)
    x=x.astype(np.float32)
    return x/(np.abs(x).max()+1e-9) if norm else x
def pitch(x,semi): r=2**(semi/12); return signal.resample(x,int(len(x)/r)).astype(np.float32)
def shelf(x,f0,g):
    A=10**(g/40); w0=2*np.pi*f0/SR; al=np.sin(w0)/2*np.sqrt(2); c=np.cos(w0)
    b=[A*((A+1)-(A-1)*c+2*np.sqrt(A)*al),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-2*np.sqrt(A)*al)]
    a=[(A+1)+(A-1)*c+2*np.sqrt(A)*al,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-2*np.sqrt(A)*al]
    return signal.lfilter(np.array(b)/a[0],np.array(a)/a[0],x).astype(np.float32)
def fade(x,n=0.03,out=0.06):
    x=x.copy(); a=int(n*SR); b=int(out*SR); x[:a]*=np.linspace(0,1,a) if a else 1; x[-b:]*=np.linspace(1,0,b); return x
R='snd/'; S={}
S['pop']=ld(R+'pop.wav'); S['pop2']=pitch(S['pop'],2.5); S['pop3']=pitch(S['pop'],-3)
S['tick']=ld(R+'tick.wav'); S['tick2']=pitch(S['tick'],3)
S['flick']=ld(R+'flick.wav'); S['keys']=fade(ld(R+'keys.wav')[:int(.75*SR)],0,.15)
wh=shelf(ld(R+'whoosh.wav'),130,7); wh/=np.abs(wh).max(); S['whoosh']=fade(wh[:int(.9*SR)],0.02,.3); S['whoosh2']=fade(pitch(wh,4)[:int(.5*SR)],0.02,.2)
S['send']=ld(R+'send.wav'); S['riser']=fade(ld(R+'riser.wav')[:int(1.0*SR)],.2,.25)
S['slap']=ld('snd/slap.wav'); S['marker']=fade(ld('snd/marker.wav')[:int(.42*SR)],0.01,.1); S['mailbox']=ld('snd/mailbox.wav'); S['envelope']=fade(ld('snd/envelope.wav')[:int(1.0*SR)],0.01,.2); S['shimmer']=fade(ld('snd/shimmer.wav'),0.01,.4)
GAIN=dict(pop=.26,pop2=.22,pop3=.26,tick=.15,tick2=.13,flick=.15,keys=.24,whoosh=.20,whoosh2=.15,send=.16,riser=.07,slap=.30,marker=.10,mailbox=.17,envelope=.30,shimmer=.12)
LEAD=dict(whoosh=.10,whoosh2=.06,flick=.02,keys=.03,riser=.6)
PRI=dict(mailbox=3,envelope=3,slap=2.2,marker=1.6,pop=2,pop2=2,pop3=2,tick=2,tick2=2,flick=1.8,whoosh=1.9,keys=1.7,send=1.7,shimmer=1.5,riser=1.2,whoosh2=1.0)
ex=[b-.02 for a,b in TL['WIN'] if b<1e8]
C=[c for c in TL['CUES'] if not (c[1]=='whoosh2' and any(abs(c[0]-e)<.01 for e in ex))]
C.sort(key=lambda c:-(PRI[c[1]]+c[2]*.5)); keep=[]
MINGAP=0.33; SFXG=1.45   # effects sit well above the music (Sanjay, 21 Dec): voice > effects > music
for c in C:
    if all(abs(c[0]-k[0])>=MINGAP for k in keep): keep.append(c)
keep.sort(); print(len(TL['CUES']),'cues ->',len(keep),'kept, %.2f per s'%(len(keep)/T))
from collections import Counter; print(Counter(k[1] for k in keep))
sfx=np.zeros(int((T+1.5)*SR),np.float32)
for t,k,g in keep:
    x=S[k]*GAIN[k]*g*SFXG; i=int(max(0,t-LEAD.get(k,0))*SR); x=x[:len(sfx)-i]; sfx[i:i+len(x)]+=x
sf.write('sfx.wav',sfx[:int(T*SR)],SR); json.dump(keep,open('cues_kept.json','w'))
# voice
def lufs(path):
    e=subprocess.run(['ffmpeg','-nostdin','-i',path,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    s=e[e.rindex('Summary:'):]; I=float(s.split('I:')[1].split('LUFS')[0]); pk=float(s.split('Peak:')[1].split('dBFS')[0]); return I,pk
rI,rP=lufs('cut.wav'); pre=-19-rI
subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i','cut.wav','-af','volume=%.2fdB,highpass=f=70,bass=g=1.5:f=140,equalizer=f=3600:t=q:w=1:g=1.5,acompressor=threshold=0.3:ratio=1.6:attack=12:release=300:makeup=1.1:knee=6,alimiter=limit=0.45:attack=2:release=50:level=false'%pre,'-ar',str(SR),'-c:a','pcm_f32le','voice.wav'],check=True)
vI,vP=lufs('voice.wav'); print('raw I %.1f peak %.1f | voice I %.1f peak %.1f'%(rI,rP,vI,vP))
v=ld('voice.wav',False)*10**((-16-vI)/20)
# music: video t <-> music t+OFF
OFF=86.7; subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',str(OFF),'-t','%.3f'%T,'-i','snd/violin.mp3','-ac','2','-ar',str(SR),'mus_raw.wav'],check=True)
m,_sr=sf.read('mus_raw.wav'); m=m.astype(np.float32)
# slow leveller: hold the bed even (the piece swells late), 70% of the way to its median level, +-7 dB at most
hp=SR//2; e=np.array([np.sqrt(np.mean(m[i:i+3*SR]**2))+1e-6 for i in range(0,len(m),hp)]); ed=20*np.log10(e); gd=np.clip((np.median(ed)-ed)*.7,-7,7)
gcur=np.interp(np.arange(len(m)),np.arange(len(gd))*hp+1.5*SR,gd); m*=(10**(gcur/20))[:,None].astype(np.float32)
sf.write('mus_lev.wav',m,SR,subtype='FLOAT'); mI,_=lufs('mus_lev.wav'); MUS=-34.0; m*=10**((MUS-mI)/20)
n=int(T*SR); m=np.pad(m,((0,max(0,n-len(m))),(0,0)))[:n]; env=np.ones(n,np.float32)
fi=int(.4*SR); env[:fi]=np.linspace(0,1,fi); fo=int(.9*SR); env[-fo:]*=np.linspace(1,0,fo)
a=int((SC['c1'][0]-.42)*SR); b=int((SC['c1'][0]-.02)*SR); r=int(.07*SR); env[a:a+r]*=np.linspace(1,0,r); env[a+r:b]=0; env[b:b+r]*=np.linspace(0,1,r)
m*=env[:,None]
v=np.pad(v,(0,max(0,n-len(v))))[:n]; s=np.pad(sfx,(0,max(0,n-len(sfx))))[:n]
mix=m+(v+s)[:,None]; sf.write('mix_pre.wav',mix,SR,subtype='FLOAT'); sf.write('voice_lvl.wav',v,SR,subtype='FLOAT'); sf.write('music_lvl.wav',m,SR,subtype='FLOAT')
print('music I %.1f -> %.1f ; stop %.2f-%.2f'%(mI,MUS,SC['c1'][0]-.42,SC['c1'][0]))
# master: plain gain to -14 LUFS, then a peak limiter at -1.5 dBFS (no dynamic normaliser)
g=0.0
for it in range(3):
    pI,pP=lufs('mix_pre.wav') if it==0 else (fI,fP)
    if it==0: g=-14-pI
    else: g+=-14-fI
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i','mix_pre.wav','-af','volume=%.2fdB,alimiter=limit=0.82:attack=2:release=50:level=false'%g,'-ar',str(SR),'mix.wav'],check=True)
    fI,fP=lufs('mix.wav'); print('master pass',it,'gain %.2f dB -> I %.2f TP %.2f'%(g,fI,fP))
    if abs(fI+14)<0.15: break
for nm in ['voice_lvl.wav','music_lvl.wav','sfx.wav']: print(nm,lufs(nm))
