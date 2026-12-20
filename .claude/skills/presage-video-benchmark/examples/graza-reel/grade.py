import cv2,numpy as np
def sstep(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def grade(bgr, hue=9.0, knee=14.0, comp=0.42, sc=0.05, gam=0.90, lift=0.015, sh=0.0):
    """bgr uint8 -> bgr uint8. Skin: less red/orange (hue toward gold, chroma compressed). Then exposure + gentle S curve."""
    lab=cv2.cvtColor(bgr.astype(np.float32)/255,cv2.COLOR_BGR2Lab); L,a,b=lab[...,0],lab[...,1],lab[...,2]
    C=np.hypot(a,b); h=np.degrees(np.arctan2(b,a))
    w=sstep(8,24,h)*(1-sstep(46,62,h))            # reds/oranges where skin sits; real oranges (door sun) mostly left alone
    C2=C-comp*w*np.maximum(0,C-knee); h2=h+hue*w
    a2=C2*np.cos(np.radians(h2)); b2=C2*np.sin(np.radians(h2))
    n=1-np.clip(C/30,0,1); a2=a2+2.5*n; b2=b2+1.5*n   # neutral the slightly green-cyan wall
    x=np.clip(L/100,0,1)**gam; x=x-sc*np.sin(2*np.pi*x); x=x+sh*(1-x)**2.5*np.minimum(1,x*6+.35); x=lift+x*(1-lift)
    out=cv2.cvtColor(np.dstack([np.clip(x,0,1)*100,a2,b2]).astype(np.float32),cv2.COLOR_Lab2BGR)
    return (np.clip(out,0,1)*255+.5).astype(np.uint8)
def grain(bgr,seed=0,amt=0.035):
    r=np.random.default_rng(seed); H,W=bgr.shape[:2]
    g=cv2.GaussianBlur(r.standard_normal((H,W)).astype(np.float32),(0,0),0.75)*1.9
    y=bgr.astype(np.float32)/255; lum=y.mean(2); wt=0.45+0.55*np.sin(np.pi*np.clip(lum,0,1))  # strongest in midtones
    return (np.clip(y+(g*wt*amt)[...,None],0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    f=cv2.imread('cand_2.png'); o=grain(grade(f),1)
    cv2.imwrite('grade_v1.png',o); cv2.imwrite('grade_ba.jpg',np.hstack([f,o]),[cv2.IMWRITE_JPEG_QUALITY,93])
    cv2.imwrite('grade_face.jpg',np.hstack([f[380:1180,230:830],o[380:1180,230:830]]),[cv2.IMWRITE_JPEG_QUALITY,93])
    lab=cv2.cvtColor(o,cv2.COLOR_BGR2LAB).astype(np.float32)
    for k,(x,y,w,h) in {'cheekL':(560,760,60,60),'forehead':(470,560,80,40),'hand':(640,1240,70,60),'shirt':(250,1500,120,120),'wall':(850,500,150,200),'sun':(40,900,60,80),'hair':(480,330,100,60)}.items():
        l=lab[y:y+h,x:x+w].reshape(-1,3).mean(0); print('%-9s L%.0f a%+.0f b%+.0f'%(k,l[0]/2.55,l[1]-128,l[2]-128))
