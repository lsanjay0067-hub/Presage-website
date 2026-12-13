import sys, numpy as np, soundfile as sf
from nara_wpe.wpe import wpe
from nara_wpe.utils import stft, istft
inp,out,taps,delay=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
x,sr=sf.read(inp); N,H=1024,256
Y=stft(x[None,:],size=N,shift=H).transpose(2,0,1)          # (F, D=1, T)
T=Y.shape[2]; Z=np.empty_like(Y); B=1500                    # process in blocks of ~8 s so the filter follows the take
for s in range(0,T,B):
    e=min(T,s+B); s0=max(0,e-B) if e-s<B//2 else s
    Z[:,:,s0:e]=wpe(Y[:,:,s0:e],taps=taps,delay=delay,iterations=4,statistics_mode='full')
z=istft(Z.transpose(1,2,0),size=N,shift=H)[0][:len(x)]
sf.write(out,z,sr,subtype='PCM_24'); print('wpe done',len(x),len(z))
