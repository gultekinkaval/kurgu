import cv2,numpy as np,subprocess,sys
img_p,mask_p,move,dur,out=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]),sys.argv[5]
PT=sys.argv[6] if len(sys.argv)>6 else 'none'; FOCUS=int(sys.argv[7]) if len(sys.argv)>7 else 1
EM=[float(v) for v in sys.argv[8].split(',')] if len(sys.argv)>8 else [0.5,0.8]
W,H,FPS=1920,1080,30
img=cv2.imread(img_p); m=cv2.imread(mask_p,0)
# base canvas 2304x1296 (cover)
BW,BH=2304,1296
def cover(a,interp):
    h,w=a.shape[:2]; s=max(BW/w,BH/h); a=cv2.resize(a,(round(w*s),round(h*s)),interpolation=interp)
    y=(a.shape[0]-BH)//2; x=(a.shape[1]-BW)//2; return a[y:y+BH,x:x+BW]
SH,SWd=img.shape[:2]; CS=max(BW/SWd,BH/SH); CX0=(round(SWd*CS)-BW)//2; CY0=(round(SH*CS)-BH)//2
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
R=np.random.RandomState(11)
def sprite(r):
    k=int(r*4)+1; g=cv2.getGaussianKernel(2*k+1,r); return (g@g.T/(g@g.T).max()).astype(np.float32)
def add(fr,sp,x,y,col,a):
    h,w=sp.shape; x0=int(x)-w//2; y0=int(y)-h//2
    xa,ya=max(0,x0),max(0,y0); xb,yb=min(W,x0+w),min(H,y0+h)
    if xb<=xa or yb<=ya: return
    s_=sp[ya-y0:yb-y0,xa-x0:xb-x0][...,None]*a
    fr[ya:yb,xa:xb]+=s_*np.array(col,np.float32)
P=[]
if PT=='dust':
    for _ in range(60):
        z=R.rand(); P.append(dict(x=R.rand()*W,y=R.rand()*H,r=0.8+z*3.2,vx=R.uniform(-10,14),vy=R.uniform(-9,4),wa=R.uniform(6,18),wf=R.uniform(0.15,0.4),ph=R.rand()*6.28,a=0.35+0.6*R.rand(),tw=R.uniform(0.8,2.2)))
elif PT=='leaves':
    COLS=[(40,110,200),(30,80,170),(50,150,220),(30,60,130),(60,170,210)]
    for _ in range(16):
        z=R.rand(); P.append(dict(x=R.rand()*W,y=R.uniform(-H*0.9,H*0.6),sz=11+z*18,vy=55+z*70,wa=R.uniform(25,60),wf=R.uniform(0.35,0.8),ph=R.rand()*6.28,rs=R.uniform(-120,120),col=COLS[R.randint(len(COLS))],bl=0.6+ (1.6 if z>0.8 else 0)))
elif PT=='sparks':
    for _ in range(110):
        P.append(dict(t0=R.uniform(-2,dur),life=R.uniform(1.0,2.2),ox=R.normal(0,22),vy=R.uniform(70,170),wa=R.uniform(8,30),wf=R.uniform(0.6,1.6),ph=R.rand()*6.28,r=R.uniform(0.9,2.2),fl=R.uniform(6,14)))
SPR={}
def gs(r):
    k=round(r*2)/2
    if k not in SPR: SPR[k]=sprite(max(k,0.5))
    return SPR[k]
def particles(fr,tt,Mb):
    if PT=='dust':
        for q in P:
            x=(q['x']+q['vx']*tt+q['wa']*np.sin(tt*q['wf']*6.28+q['ph']))%W
            y=(q['y']+q['vy']*tt+q['wa']*0.6*np.cos(tt*q['wf']*5+q['ph']))%H
            a=q['a']*(0.55+0.45*np.sin(tt*q['tw']+q['ph']))
            add(fr,gs(q['r']),x,y,(110,190,255),a*0.9)
    elif PT=='leaves':
        for q in P:
            y=q['y']+q['vy']*tt; x=q['x']+q['wa']*np.sin(tt*q['wf']*6.28+q['ph'])+18*tt
            if y<-40 or y>H+40: continue
            ang=q['rs']*tt+q['ph']*57; sq=abs(np.cos(tt*q['wf']*4+q['ph']))*0.7+0.3
            sz=q['sz']; S=int(sz*2.6); pat=np.zeros((S,S),np.float32)
            cv2.ellipse(pat,(S//2,S//2),(int(sz),max(2,int(sz*0.45*sq))),ang,0,360,1.0,-1,cv2.LINE_AA)
            cv2.line(pat,(S//2,S//2),(int(S//2+np.cos(np.radians(ang))*sz*1.2),int(S//2+np.sin(np.radians(ang))*sz*1.2)),0.9,1,cv2.LINE_AA)
            pat=cv2.GaussianBlur(pat,(0,0),q['bl'])
            x0=int(x)-S//2; y0=int(y)-S//2; xa,ya=max(0,x0),max(0,y0); xb,yb=min(W,x0+S),min(H,y0+S)
            if xb<=xa or yb<=ya: continue
            al=pat[ya-y0:yb-y0,xa-x0:xb-x0][...,None]*0.95
            fr[ya:yb,xa:xb]=fr[ya:yb,xa:xb]*(1-al)+al*np.array(q['col'],np.float32)
    elif PT=='sparks':
        cxs=EM[0]*SWd*CS-CX0; cys=EM[1]*SH*CS-CY0
        ex=Mb[0,0]*cxs+Mb[0,2]; ey=Mb[1,1]*cys+Mb[1,2]
        for q in P:
            age=tt-q['t0']
            if age<0 or age>q['life']: continue
            u=age/q['life']; x=ex+q['ox']+q['wa']*np.sin(age*q['wf']*6.28+q['ph'])*u*2; y=ey-q['vy']*age
            a=(1-u)**1.3*(0.7+0.3*np.sin(age*q['fl']))
            add(fr,gs(q['r']*2.2),x,y,(40,120,255),a*0.5)
            add(fr,gs(q['r']),x,y,(120,200,255),a*1.2)
def blur(a,sg):
    return a if sg<0.25 else cv2.GaussianBlur(a,(0,0),sg)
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
    tt=i/FPS
    fr=B*(1-A)+F*A
    if FOCUS:
        f=ease(min(max((tt-0.4)/2.2,0),1))
        if f>0.01:
            a_s=cv2.resize(A[...,0],(W//4,H//4)); a_s=cv2.dilate(a_s,np.ones((9,9),np.uint8)); a_s=cv2.GaussianBlur(a_s,(0,0),22)
            wbg=1-np.clip(cv2.resize(a_s,(W,H))*1.4,0,1)
            rows=np.nonzero(A[...,0].max(1)>0.5)[0]; top=rows.min() if len(rows) else H*0.2
            ys_=np.arange(H,dtype=np.float32)[:,None]; sh=top+0.45*(H-top); fd=0.2*(H-top)
            wbg=wbg*np.clip((sh-ys_)/fd,0,1)
            fb=cv2.GaussianBlur(fr,(0,0),2.8)
            wq=(wbg*f)[...,None]; fr=fr*(1-wq)+fb*wq
    particles(fr,tt,Mb)
    # light sweep
    pos=-600+ (W*0.8+H*0.6+1200)*(i/max(N-1,1))
    band=np.exp(-((diag-pos)/260.0)**2)[...,None]
    fr=fr+band*np.array([20,28,36],np.float32)  # warm light (BGR)
    fr=fr*vig
    p.stdin.write(np.clip(fr,0,255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
