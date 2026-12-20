import subprocess,numpy as np,mediapipe as mp,json,glob,sys
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision
SRC={'a':"/mnt/user-data/uploads/9310e381-583d-4d32-b7e4-4f021b5ab19a/IMG_1688 2.mov",'b':"/mnt/user-data/uploads/8a782068-53e8-4989-9c91-8b8107172499/IMG_1688 3.MOV"}
mf=glob.glob('model/*.task')[0]   # MediaPipe face_landmarker.task; W,H=540,960; F=5
lm=vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path=mf),output_face_blendshapes=True,num_faces=1))
out={}
for k in 'ab':
    p=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-i',SRC[k],'-vf',f'fps={F},scale=540:960','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE); fr=[]; i=0
    while True:
        buf=p.stdout.read(W*H*3)
        if len(buf)<W*H*3: break
        r=lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.frombuffer(buf,np.uint8).reshape(H,W,3).copy())); t=i/F; i+=1
        if not r.face_landmarks: fr.append([round(t,2),None,None]); continue
        L=r.face_landmarks[0]; bs={c.category_name:c.score for c in r.face_blendshapes[0]}
        ey=(L[33].y+L[263].y)/2; pr=(L[1].y-ey)/(L[152].y-ey)
        fr.append([round(t,2),round(pr,3),round((bs['eyeLookDownLeft']+bs['eyeLookDownRight'])/2,3)])
    out[k]=fr; print(k,len(fr),flush=True)
json.dump(out,open('gaze_full.json','w'))
