import subprocess,os,sys,json,math
import numpy as np, cv2
from PIL import Image,ImageDraw,ImageFont,ImageFilter
SP=os.path.dirname(os.path.abspath(__file__))+os.sep
C=json.load(open(sys.argv[1],encoding='utf-8')); CFGDIR=os.path.dirname(os.path.abspath(sys.argv[1]))
A=os.path.abspath(os.path.join(CFGDIR,C.get('assets','.')))+os.sep
os.chdir(CFGDIR); os.makedirs('seg',exist_ok=True); os.makedirs('mask',exist_ok=True)
FPS=30;W,H=1920,1080
def run(c):
    r=subprocess.run(c,capture_output=True,text=True)
    if r.returncode: print(r.stderr[-1500:],flush=True); sys.exit(1)
D=C['dur']; seq=[]; t=0; ii=vi=0
while t<D-0.01:
    for k,l in C['cycle']:
        if t>=D-0.01: break
        l=min(l,D-t); ref=None
        if k=='img': ref=C['imgs'][min(ii,len(C['imgs'])-1)]; ii+=1
        elif k=='vid': ref=C['vids'][min(vi,len(C['vids'])-1)]; vi+=1
        seq.append([k,ref,t,l]); t+=l
if seq[-1][3]<2.5: seq[-2][3]+=seq[-1][3]; seq.pop()
def slot(s):
    for x in seq:
        if abs(x[2]-s)<0.6: return x
    for x in seq:
        if x[2]<=s<x[2]+x[3]: return x
    return seq[-1]
FONTS=[('PlayfairDisplay-VF.ttf','SemiBold',112,3),('CormorantGaramond-VF.ttf','Bold',126,3),('PlayfairDisplay-Italic-VF.ttf','SemiBold Italic',112,3),('Cinzel-VF.ttf','Bold',104,4),('DMSerifDisplay-Regular.ttf',None,112,2)]
COLORS=[((255,255,255),(120,195,255)),((200,232,255),(255,255,255)),((185,240,240),(110,220,230)),((215,215,255),(160,170,255)),((235,248,255),(150,210,255))]
ANIMS=['float_in','type_diag','wave','drift','type']
def getfont(fi,txt,scale=1.0):
    f,var,sz,tr=FONTS[fi]; sz=int(sz*scale)
    while True:
        F=ImageFont.truetype(os.path.join(SP,'fonts',f),sz)
        if var: F.set_variation_by_name(var)
        w=sum(F.getlength(c) for c in txt)+tr*len(txt)
        if w<1450 or sz<56: return F,tr,w
        sz-=4
def layout(F,tr,txt):
    xs=[];x=0
    for c in txt: xs.append(x); x+=F.getlength(c)+tr
    asc,desc=F.getmetrics(); return xs,x,asc+desc
PAD=70
def draw_text(F,tr,txt,fill,glowc,xs,tw,th,nch=None,dy=None,alpha=1.0,pulse=1.0,charalpha=None):
    size=(int(tw)+2*PAD,int(th)+2*PAD)
    lay=lambda: Image.new('RGBA',size,(0,0,0,0))
    sh,gl,tx=lay(),lay(),lay()
    ds,dg,dt=ImageDraw.Draw(sh),ImageDraw.Draw(gl),ImageDraw.Draw(tx)
    n=len(txt) if nch is None else nch
    for i,c in enumerate(txt[:n]):
        ca=1.0 if charalpha is None else charalpha[i]
        if ca<=0: continue
        x=PAD+xs[i]; y=PAD+(dy[i] if dy is not None else 0)
        ds.text((x+3,y+4),c,font=F,fill=(0,0,0,int(150*ca)))
        dg.text((x,y),c,font=F,fill=glowc+(int(230*ca*pulse),),stroke_width=4,stroke_fill=glowc+(int(200*ca*pulse),))
        dt.text((x,y),c,font=F,fill=fill+(int(255*ca),),stroke_width=1,stroke_fill=fill+(int(255*ca),))
    sh=sh.filter(ImageFilter.GaussianBlur(6)); gl=gl.filter(ImageFilter.GaussianBlur(12))
    im=Image.alpha_composite(Image.alpha_composite(sh,gl),tx)
    if alpha<1:
        a=np.array(im); a[...,3]=(a[...,3]*alpha).astype(np.uint8); im=Image.fromarray(a)
    return im
def ease(x): x=min(max(x,0),1); return x*x*(3-2*x)
# subject masks for placement
from rembg import remove,new_session
sess=None
DET=cv2.FaceDetectorYN.create(os.path.join(SP,'models','yunet.onnx'),'',(1920,1080),0.6)
def subject_mask(k,ref,st):
    global sess
    p=f'mask/place_{k}_{ref}.png'
    if not os.path.exists(p):
        if k=='img': src=Image.open(os.path.join(A,C['imgfiles'][str(ref)])).convert('RGB')
        else:
            raw=subprocess.run(['ffmpeg','-v','error','-ss','3','-i',os.path.join(A,C['vidfiles'][str(ref)]),'-frames:v','1','-f','image2pipe','-vcodec','png','-'],capture_output=True).stdout
            import io; src=Image.open(io.BytesIO(raw)).convert('RGB')
        if sess is None: sess=new_session('isnet-general-use')
        m=remove(src,session=sess,only_mask=True)
        m.resize((W,H)).save(p)
        src.resize((W,H)).save(p.replace('.png','_src.jpg'))
    m=(np.array(Image.open(p))>100).astype(np.uint8)
    m=cv2.dilate(m,np.ones((71,71),np.uint8)).astype(np.float32)
    g=cv2.cvtColor(np.array(Image.open(p.replace('.png','_src.jpg'))),cv2.COLOR_RGB2GRAY)
    e=cv2.Canny(g,60,160).astype(np.float32)/255
    fm=np.zeros((H,W),np.float32)
    im=cv2.imread(p.replace('.png','_src.jpg')); DET.setInputSize((W,H)); _,ff=DET.detect(im)
    if ff is not None:
        for r in ff:
            x,y,w,h=[int(v) for v in r[:4]]
            fm[max(0,int(y-0.8*h)):int(y+1.7*h),max(0,int(x-0.9*w)):int(x+1.9*w)]=1
    m=np.maximum(m,fm)
    return m+fm*8,e
def place(m,e,bw,bh,lastpos):
    M=40; cands={'TL':(M,M),'TR':(W-bw-M,M),'TC':((W-bw)//2,M),'BL':(M,H-bh-M),'BR':(W-bw-M,H-bh-M),'BC':((W-bw)//2,H-bh-M),'ML':(M,(H-bh)//2),'MR':(W-bw-M,(H-bh)//2)}
    best=None
    for k,(x,y) in cands.items():
        x=max(0,min(W-bw,x)); y=max(0,min(H-bh,y))
        box=(slice(y+PAD,y+bh-PAD),slice(x+PAD,x+bw-PAD))
        sc=m[box].mean()*60+e[box].mean()*2+(0.5 if k==lastpos else 0)+(0.2 if k[0]=='B' else 0)
        if best is None or sc<best[0]: best=(sc,k,x,y)
    return best
txts=[]
for line in open(C['texts'],encoding='utf-8'):
    if line.startswith('#') or not line.strip(): continue
    key,start,txt,pos=line.strip().split('|'); txts.append((float(start),txt))
os.makedirs('tclip2',exist_ok=True)
inputs=[];fc=[];prev='[0:v]';lastpos=None
for j,(start,txt) in enumerate(txts):
    k,ref,st,l=slot(start)
    fi=j%len(FONTS)
    fill,glowc=COLORS[(j*2)%len(COLORS)]; anim=ANIMS[j%len(ANIMS)]
    ang=-7 if anim=='type_diag' else 0
    s=start+0.4; e_=st+l-0.25; d=e_-s; N=int(d*FPS)
    margin=60
    m,e=subject_mask(k,ref,st)
    choice=None
    for scale in (1.0,0.86,0.74):
        F,tr,_=getfont(fi,txt,scale); xs,tw,th=layout(F,tr,txt)
        base=draw_text(F,tr,txt,fill,glowc,xs,tw,th); bw0,bh0=base.size
        if ang: rb=base.rotate(ang,expand=True,resample=Image.BICUBIC); bw0,bh0=rb.size
        cw,ch=bw0+2*margin,bh0+2*margin
        sc,pos,px,py=place(m,e,cw,ch,lastpos); sc+= (1-scale)*1.2
        if choice is None or sc<choice[0]: choice=(sc,pos,px,py,F,tr,xs,tw,th,cw,ch)
    _,pos,px,py,F,tr,xs,tw,th,cw,ch=choice; lastpos=pos
    out=f'tclip2/{j:02d}.mov'
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{cw}x{ch}','-r',str(FPS),'-i','-','-c:v','qtrle',out],stdin=subprocess.PIPE)
    tin,tout=1.3,0.9
    cache=None
    for i in range(N):
        tt=i/FPS; pulse=0.8+0.2*math.sin(tt*1.8)
        pin=ease(tt/tin); pout=ease((tt-(d-tout))/tout) if tt>d-tout else 0
        bob=6*math.sin(tt*1.4)
        dx=0;dy=0;alpha=1-pout;nch=None;dyc=None;ca=None;rot=0
        if anim=='float_in':
            dy=(1-pin)*70+10*math.sin(tt*1.3); dx=14*math.sin(tt*0.7); alpha=pin*(1-pout)
        elif anim=='drift':
            sgn=-1 if j%2 else 1
            dx=sgn*((1-pin)*130 - 30*min(1,tt/d)) + sgn*pout*130; dy=8*math.sin(tt*1.5); alpha=pin*(1-pout)
        elif anim=='type':
            nch=min(len(txt),int(tt/0.09)+1)
            dyc=[4*math.sin(tt*1.8-i2*0.45) for i2 in range(len(txt))]
        elif anim=='type_diag':
            nch=min(len(txt),int(tt/0.09)+1); dy=7*math.sin(tt*1.2); rot=1.6*math.sin(tt*0.9)
        elif anim=='wave':
            dyc=[11*math.sin(tt*2.0-i2*0.55) for i2 in range(len(txt))]
            ca=[ease((tt-i2*0.06)/0.5) for i2 in range(len(txt))]; alpha=1-pout
        if anim in('wave','type','type_diag') or cache is None or i%4==0:
            im=draw_text(F,tr,txt,fill,glowc,xs,tw,th,nch=nch,dy=dyc,alpha=1.0,pulse=pulse,charalpha=ca)
            if ang or rot: im=im.rotate(ang+rot,expand=True,resample=Image.BICUBIC)
            if anim not in('wave','type','type_diag'): cache=im
        else: im=cache
        if alpha<1:
            a=np.array(im); a[...,3]=(a[...,3]*max(alpha,0)).astype(np.uint8); g=Image.fromarray(a)
        else: g=im
        frame=Image.new('RGBA',(cw,ch),(0,0,0,0))
        ox=int(round(margin+dx)); oy=int(round(max(0,min(ch-g.size[1],margin+dy))))
        x0=max(0,ox); x1=min(cw,ox+g.size[0])
        if x1>x0: frame.alpha_composite(g.crop((x0-ox,0,x1-ox,min(g.size[1],ch-oy))),(x0,oy))
        p.stdin.write(frame.tobytes())
    p.stdin.close(); p.wait()
    inputs+=['-i',out]; kk=j+2
    fc.append(f"[{kk}:v]setpts=PTS+{s:.3f}/TB[t{j}]")
    fc.append(f"{prev}[t{j}]overlay={px}:{py}:eof_action=pass[o{j}]"); prev=f'[o{j}]'
    print('txt',j,anim,pos,round(float((m[py:py+ch,px:px+cw]>2).mean()),3),FONTS[fi][0],flush=True)
open('fc4.txt','w').write(';'.join(fc))
run(['ffmpeg','-y','-i','base.mp4','-i',os.path.join(A,C['audio'])]+inputs+['-filter_complex_script','fc4.txt','-map',prev,'-map','1:a','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',C['out']])
print('DONE',flush=True)
