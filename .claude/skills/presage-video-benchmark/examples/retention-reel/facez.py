# zoomed face video: hard punch-ins at phrase boundaries, slow push inside each beat. Anchor = face centre.
import subprocess, numpy as np, cv2, json, re, sys
src='../grade_d.mp4'; out='face_z.mp4'; W,H,FPS=1080,1920,60; N=int(open('../grade_d.n').read()); K=1.3/1.2
FACE=json.loads(re.search(r'const FACE=(\[\[.*?\]\]);',open('video.html').read(),re.S).group(1))
AX,AY=540,640
def z(t):
    for i,(a,z0,z1) in enumerate(FACE):
        b=FACE[i+1][0] if i+1<len(FACE) else 66.63
        if a<=t<b: u=(t-a)/(b-a); return z0+(z1-z0)*u
    return 1.0
dec=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
for i in range(N):
    b=dec.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    f=np.frombuffer(b,np.uint8).reshape(H,W,3); s=z((lambda x: x if x < 32.0 else (x + 0.141026 if x < 56.318974 else x + 0.269231))(i/FPS/K))
    if s>1.0005:
        M=np.float32([[s,0,AX-s*AX],[0,s,AY-s*AY]]); f=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
        if s>1.25: f=cv2.addWeighted(f,1.35,cv2.GaussianBlur(f,(0,0),1.6),-0.35,0)
    enc.stdin.write(f.tobytes())
enc.stdin.close(); enc.wait(); print('frames',i+1)
