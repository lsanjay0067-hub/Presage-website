import subprocess,numpy as np,mediapipe as mp,json,glob
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision
SRC={'a':"/mnt/user-data/uploads/9310e381-583d-4d32-b7e4-4f021b5ab19a/IMG_1688 2.mov",'b':"/mnt/user-data/uploads/8a782068-53e8-4989-9c91-8b8107172499/IMG_1688 3.MOV"}
mf=glob.glob('model/*.task')[0]   # MediaPipe face_landmarker.task; W,H=540,960
R=[('b',23.4,26.8),('b',59.2,63.8),('b',91.8,95.0),('a',4.9,7.9),('a',19.5,23.0),('a',81.9,88.4),('a',158.0,163.2),('a',173.6,176.0),('a',196.0,202.2),('a',275.4,279.8)]
lm=vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path=mf),output_face_blendshapes=True,num_faces=1))
out={}
for k,a,b in R:
    p=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-ss',str(a),'-t',str(b-a),'-i',SRC[k],'-vf','fps=30,scale=540:960','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE); fr=[]
    i=0
    while True:
        buf=p.stdout.read(W*H*3)
        if len(buf)<W*H*3: break
        r=lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.frombuffer(buf,np.uint8).reshape(H,W,3).copy())); t=a+i/30; i+=1
        if not r.face_landmarks: fr.append([round(t,3),None]); continue
        L=r.face_landmarks[0]; bs={c.category_name:c.score for c in r.face_blendshapes[0]}
        ey=(L[33].y+L[263].y)/2; pr=(L[1].y-ey)/(L[152].y-ey)
        fr.append([round(t,3),round(pr,3),round((bs['eyeLookDownLeft']+bs['eyeLookDownRight'])/2,3),round((bs['eyeBlinkLeft']+bs['eyeBlinkRight'])/2,3),round((L[33].x+L[263].x)/2*1080,1),round(ey*1920,1),round((L[152].y-ey)*1920,1),round(abs(L[454].x-L[234].x)*1080,1)])
    out['%s_%.1f'%(k,a)]=fr
    # print down runs
    runs=[];cur=None
    for f in fr:
        dn=f[1] is None or f[1]>0.47 or (f[2]>0.45)
        if dn and cur is None: cur=f[0]
        if not dn and cur is not None: runs.append((cur,f[0])); cur=None
    if cur is not None: runs.append((cur,fr[-1][0]))
    g=[f for f in fr if f[1] is not None and f[1]<.47]
    print(k,a,b,'down runs',[(round(x,2),round(y,2)) for x,y in runs if y-x>0.1],'| eye-chin %.0f fw %.0f ey %.0f ex %.0f'%(np.median([f[6] for f in g]),np.median([f[7] for f in g]),np.median([f[5] for f in g]),np.median([f[4] for f in g])))
json.dump(out,open('gaze30.json','w'))
