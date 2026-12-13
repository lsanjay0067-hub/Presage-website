import numpy as np, soundfile as sf, json
from scipy.signal import correlate, butter, sosfilt
cam,sr=sf.read('cam.wav'); mem,_=sf.read('raw.wav')
sos=butter(4,[300,3400],'bp',fs=sr,output='sos')
def env(x,h=480):
    y=np.abs(sosfilt(sos,x)); m=len(y)//h*h; e=y[:m].reshape(-1,h).mean(1); e=np.log(e+1e-5); return e-e.mean()
ec,em=env(cam),env(mem)
c=correlate(ec,em,'full'); k=c.argmax()-(len(em)-1); off=k*0.01
print('global: memo t=0 sits at video t=%.2f s, peak/median %.1f'%(off,c.max()/np.median(np.abs(c))))
# fine, sample-level, per window
bc,bm=sosfilt(sos,cam),sosfilt(sos,mem); res=[]
for t in np.arange(5,len(mem)/sr-8,12.0):
    a=bm[int(t*sr):int((t+6)*sr)]; s0=int((t+off-0.5)*sr); b=bc[s0:s0+int(7*sr)]
    if len(b)<len(a): break
    cc=correlate(b,a,'valid'); j=np.abs(cc).argmax(); lag=off-0.5+j/sr
    q=np.abs(cc).max()/(np.linalg.norm(a)*np.linalg.norm(b[j:j+len(a)])+1e-9)
    res.append((t,lag,q)); print('memo %6.1fs  offset %.4f s  corr %.2f'%(t,lag,q))
good=[(t,l) for t,l,q in res if q>0.3]
if len(good)>3:
    T=np.array(good); p=np.polyfit(T[:,0],T[:,1],1); print('fit: offset = %.5f + %.3e * t  (drift %.1f ms over the take)'%(p[1],p[0],p[0]*len(mem)/sr*1000), 'resid ms',np.round((T[:,1]-np.polyval(p,T[:,0]))*1000,1).tolist())
    json.dump({'a':p[1],'b':p[0]},open('sync.json','w'))
