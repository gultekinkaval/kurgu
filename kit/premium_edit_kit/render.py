import subprocess,os,sys,json
from PIL import Image,ImageDraw,ImageFont,ImageFilter
SP=os.path.dirname(os.path.abspath(__file__))+os.sep
C=json.load(open(sys.argv[1],encoding='utf-8')); CFGDIR=os.path.dirname(os.path.abspath(sys.argv[1]))
A=os.path.abspath(os.path.join(CFGDIR,C.get('assets','.')))+os.sep
os.chdir(CFGDIR); os.makedirs('seg',exist_ok=True); os.makedirs('mask',exist_ok=True)
FPS=30;X=0.5;W,H=1920,1080
enc=['-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r',str(FPS),'-an']
def run(c):
    r=subprocess.run(c,capture_output=True,text=True)
    if r.returncode: print(r.stderr[-1500:],flush=True); sys.exit(1)
D=C['dur']; seq=[]; t=0; ii=vi=pi=0
while t<D-0.01:
    for k,l in C['cycle']:
        if t>=D-0.01: break
        l=min(l,D-t)
        if k=='img': seq.append(['img',C['imgs'][min(ii,len(C['imgs'])-1)],t,l]); ii+=1
        elif k=='prod': seq.append(['prod',pi,t,l]); pi+=1
        else: seq.append(['vid',C['vids'][min(vi,len(C['vids'])-1)],t,l]); vi+=1
        t+=l
# merge tiny last
if seq[-1][3]<2.5: seq[-2][3]+=seq[-1][3]; seq.pop()
print('segments',len(seq),flush=True)
if C.get('prod') and not os.path.exists('prod_slow.mp4'):
    need=pi*5+X; src=C['prod']; d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',os.path.join(A,src)]))
    f=need/d
    run(['ffmpeg','-y','-i',os.path.join(A,src),'-vf',f'setpts={f}*PTS,minterpolate=fps={FPS}:mi_mode=blend,scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1','-t',str(need)]+enc+['prod_slow.mp4'])
    print('prod ok',flush=True)
from rembg import remove,new_session
sess=None
files=[]
missing=False
for n,(k,ref,st,l) in enumerate(seq):
    last=n==len(seq)-1; L=l if last else l+X
    out=f'seg/{n:02d}.mp4'; files.append((out,l))
    if os.path.exists(out): continue
    if k=='img':
        src=os.path.join(A,C['imgfiles'][str(ref)]); mp=f'mask/{ref}.png'
        if not os.path.exists(src): print('MISSING',ref,flush=True); missing=True; continue
        if not os.path.exists(mp):
            if sess is None: sess=new_session('isnet-general-use')
            im=Image.open(src).convert('RGB'); remove(im,session=sess,only_mask=True).save(mp)
        run(([sys.executable,os.path.join(SP,'fx','parallax4.py'),src,mp,C['move'][str(ref)],str(L),out,'dust','0']) if ref in C.get('dust',[]) else [sys.executable,os.path.join(SP,'fx','parallax2.py'),src,mp,C['move'][str(ref)],str(L),out])
    elif k=='prod':
        run(['ffmpeg','-y','-ss',str(ref*5),'-i','prod_slow.mp4','-t',str(L)]+enc+[out])
    else:
        run(['ffmpeg','-y','-i',os.path.join(A,C['vidfiles'][str(ref)]),'-vf',f'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1,fps={FPS},tpad=stop_mode=clone:stop_duration=2','-t',str(L)]+enc+[out])
    print('ok',n,k,ref,round(L,2),flush=True)
if missing: print('WAIT missing'); sys.exit(0)
# xfade chain with light flash
inp=[];fc=[];off=0;prev='[0:v]'
for f,l in files: inp+=['-i',f]
ex="if(eq(PLANE,0),min(255,A*P+B*(1-P)+70*sin(P*PI)),A*P+B*(1-P))"
for i in range(1,len(files)):
    off+=files[i-1][1]; lab=f'[v{i}]'
    fc.append(f"{prev}[{i}:v]xfade=transition=custom:duration={X}:offset={off:.3f}:expr='{ex}'{lab}"); prev=lab
open('fc.txt','w').write(';'.join(fc))
run(['ffmpeg','-y']+inp+['-filter_complex_script','fc.txt','-map',prev]+enc+['base.mp4'])
print('base ok',flush=True)
print('DONE base',flush=True)
