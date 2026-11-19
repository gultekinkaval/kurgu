import cv2,numpy as np,subprocess,sys
img_p,mask_p,move,dur,out=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]),sys.argv[5]
W,H,FPS=1920,1080,30
img=cv2.imread(img_p); m=cv2.imread(mask_p,0)
# base canvas 2304x1296 (cover)
BW,BH=2304,1296
def cover(a,interp):
    h,w=a.shape[:2]; s=max(BW/w,BH/h); a=cv2.resize(a,(round(w*s),round(h*s)),interpolation=interp)
    y=(a.shape[0]-BH)//2; x=(a.shape[1]-BW)//2; return a[y:y+BH,x:x+BW]
img=cover(img,cv2.INTER_LANCZOS4); m=cover(m,cv2.INTER_LINEAR)
mf=(m.astype(np.float32)/255.0)
# hard mask for inpaint
hard=(m>40).astype(np.uint8)*255
dil=cv2.dilate(hard,np.ones((25,25),np.uint8))
small=cv2.resize(img,(BW//2,BH//2)); sm=cv2.resize(dil,(BW//2,BH//2))
bg_s=cv2.inpaint(small,sm,9,cv2.INPAINT_TELEA)
bg=cv2.resize(bg_s,(BW,BH),interpolation=cv2.INTER_CUBIC)
bg=np.where(dil[...,None]>0,bg,img)  # keep sharp original outside fg
# soft alpha for fg
a0=np.clip((mf-0.35)/0.3,0,1)
alpha=cv2.GaussianBlur(a0,(0,0),1.2)[...,None]
ys,xs=np.nonzero(hard); cx,cy=(xs.mean(),ys.max()) if len(xs) else (BW/2,BH)
N=int(round(dur*FPS))
fg=img.astype(np.float32); bgf=bg.astype(np.float32)
# light sweep precompute coords
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
diag=(xx*0.8+yy*0.6)
vig=1-0.22*(((xx-W/2)/(W/2))**2+((yy-H/2)/(H/2))**2)
vig=np.clip(vig,0.7,1)[...,None]
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
def ease(t): return t*t*(3-2*t)
for i in range(N):
    t=ease(i/max(N-1,1))
    # camera params
    if move=='in': sb,sf,dxb,dxf,dyb,dyf=1.0+0.04*t,1.0+0.08*t,0,0,0,0
    elif move=='out': sb,sf,dxb,dxf,dyb,dyf=1.04-0.04*t,1.08-0.08*t,0,0,0,0
    elif move=='lr': sb,sf,dxb,dxf,dyb,dyf=1.04,1.06,-40+80*t,-75+150*t,0,0
    elif move=='rl': sb,sf,dxb,dxf,dyb,dyf=1.04,1.06,40-80*t,75-150*t,0,0
    else: sb,sf,dxb,dxf,dyb,dyf=1.04,1.06,0,0,30-60*t,55-110*t
    base=W/BW  # fit canvas into output
    def M(s,dx,dy,px,py):
        k=base*s
        # scale around pivot (px,py) in canvas coords, map to output center
        tx=W/2-k*BW/2 + (1-s)*base*(px-BW/2)*0 + dx
        ty=H/2-k*BH/2 + dy
        return np.float32([[k,0,tx],[0,k,ty]])
    Mb=M(sb,dxb,dyb,BW/2,BH/2)
    # foreground scales around its feet point so it grows toward camera
    k=base*sf; kb=base*sb
    # position of pivot in bg frame
    pbx=Mb[0,0]*cx+Mb[0,2]; pby=Mb[1,1]*cy+Mb[1,2]
    Mf=np.float32([[k,0,pbx-k*cx+(dxf-dxb)],[0,k,pby-k*cy+(dyf-dyb)]])
    B=cv2.warpAffine(bgf,Mb,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    F=cv2.warpAffine(fg,Mf,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    A=cv2.warpAffine(alpha,Mf,(W,H),flags=cv2.INTER_LINEAR,borderValue=0)[...,None]
    fr=B*(1-A)+F*A
    # light sweep
    pos=-600+ (W*0.8+H*0.6+1200)*(i/max(N-1,1))
    band=np.exp(-((diag-pos)/260.0)**2)[...,None]
    fr=fr+band*np.array([20,28,36],np.float32)  # warm light (BGR)
    fr=fr*vig
    p.stdin.write(np.clip(fr,0,255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
