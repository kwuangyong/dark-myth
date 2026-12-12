"""Paper-cutout stop-motion compositor (PIL+numpy) -> frames -> mp4. 1920x1080@30.
usage: python3 compose.py [seconds] ; env WC_FRAMES to render only some frames e.g. 0,100,200"""
import os, sys, json, math, subprocess, hashlib, numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
HERE=os.path.dirname(os.path.abspath(__file__)); EP=os.path.join(HERE,'..','..','episodes','_test-woodcut')
A=EP+'/assets/'; SCR=os.environ.get('WC_SCR','/tmp/claude-0/s/149726762177/scratchpad/wcframes')
W,H,FPS=1920,1080,30; DUR=9.0; SK=12.0; S=0.78
P=json.load(open(A+'parts.json'))
_c={}
DIM={'bg_far':.72,'bg_river':.7,'bg_mid':.8}
def img(n):
    if n not in _c:
        im=Image.open(A+n+'.png').convert('RGBA')
        if n in DIM:
            a=np.asarray(im).astype(np.float32); a[...,:3]*=DIM[n]; im=Image.fromarray(a.astype(np.uint8))
        _c[n]=im
    return _c[n]
def T(x,y): return np.array([[1,0,x],[0,1,y],[0,0,1.]])
def Sc(s,sy=None): return np.array([[s,0,0],[0,sy or s,0],[0,0,1.]])
def Rot(d):
    a=math.radians(d); c,s=math.cos(a),math.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def about(d,p): return T(*p)@Rot(d)@T(-p[0],-p[1])
def sm(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def lerp(a,b,t): return a+(b-a)*t
def hrand(*k):
    h=hashlib.md5(repr(k).encode()).digest(); return [b/255*2-1 for b in h[:3]]
F2S=T(960-500*S,1050-1250*S)@Sc(S)

def blit(cv,im,M):
    w,h=im.size; co=np.array([[0,0,1],[w,0,1],[w,h,1],[0,h,1]]).T; sc=(M@co)[:2]
    x0=max(0,int(sc[0].min())); y0=max(0,int(sc[1].min())); x1=min(W,int(sc[0].max())+1); y1=min(H,int(sc[1].max())+1)
    if x1<=x0 or y1<=y0: return
    Mi=np.linalg.inv(M)
    c=Mi[0,0]*x0+Mi[0,1]*y0+Mi[0,2]; f=Mi[1,0]*x0+Mi[1,1]*y0+Mi[1,2]
    t=im.transform((x1-x0,y1-y0),Image.AFFINE,(Mi[0,0],Mi[0,1],c,Mi[1,0],Mi[1,1],f),Image.BILINEAR)
    cv.alpha_composite(t,(x0,y0))

def part_M(name,L):  # sprite px -> figure space, with pose matrix L
    p=P[name]; return L@T(*p['origin'])@Sc(1/p['scale'])

def cam(t):
    z=1+.30*sm(t/3.2)+.10*sm((t-3)/3.5)-.06*sm((t-6.8)/2)
    fy=lerp(560,455,sm(t/3.5)); fx=960+8*math.sin(t*.7)
    sh=0
    if t>8.1: sh=14*math.exp(-(t-8.1)*7)*math.sin((t-8.1)*55)
    return z,fx,fy+sh,sh*.5
def layerM(t,p):
    z,fx,fy,sx=cam(t); zl=1+(z-1)*p; f=(960+(fx-960)*p,540+(fy-540)*p)
    return T(960,540)@Sc(zl)@T(-f[0]+sx*p,-f[1])

def eyes_int(t):
    tq=math.floor(t*SK)/SK; v=.55+.25*hrand('e',tq)[0]
    if hrand('b',tq)[1]>.82: v=.08
    if 3<=t<=7.7: v=v*.6+.4*(.5+.5*math.sin(t*5))
    if t>7.5: v=min(1.3,v+.5)
    return max(0,v)

def frame(i):
    t=i/FPS; tq=math.floor(t*SK)/SK; pi=int(round(tq*SK))
    cv=Image.new('RGBA',(W,H),(0,0,0,255))
    bgo=T(-140,-80)
    for n,p in (('bg_far',.3),('bg_river',.65),('bg_mid',.85)): blit(cv,img(n),layerM(t,p)@bgo)
    # ---- pose ----
    e=sm((tq-3)/2.4); tr=lambda k:1.3*hrand(k,pi)[0]
    sway=math.sin(tq*1.7)
    gen=lambda n,a=.7,o=1.2:(a*hrand(n,pi)[0], o*hrand(n,pi)[1], o*hrand(n,pi)[2])
    def J(n):
        r,dx,dy=gen(n); return T(dx,dy)@about(r,(500,640))
    bob=T(0,1.5*math.sin(tq*2.1))
    Lt=bob@J('torso')
    pose={}
    pose['cloak']=J('cloak')@about(1.8*math.sin(tq*1.3)*(1+e),(500,420))
    pose['skirt_L']=Lt@about(3*math.sin(tq*1.9)*(1+.8*e),(500,650))
    pose['skirt_R']=Lt@about(-3*math.sin(tq*1.9+1.2)*(1+.8*e),(500,650))
    pose['torso']=Lt
    for side,nm,sg in ((0,'armR',1),(1,'armL',-1)):
        up=sg*(e*88+ 2.0*math.sin(tq*6+side)*e)+sg*2*sway
        fo=sg*(e*30+4*math.sin(tq*2.2))
        if tq>8.1: up+=sg*10*sm((tq-8.1)/.3)*(-1 if side==0 else 1)*-1*0
        S_=(408 if side==0 else 592,446); E_=(335 if side==0 else 665,612)
        Mu=Lt@J(nm+'u')@about(up,S_); pose[nm+'_up']=Mu
        pose[nm+'_fore']=Mu@about(fo+tr(nm),E_)
    tilt=4*math.sin(tq*1.1)*(1-e)+2*e*math.sin(tq*2)
    rec=0
    if 7.7<=tq<8.15: tilt=-3*sm((tq-7.7)/.4)+tr('hh')*.5
    if tq>=8.15: rec=-9*math.exp(-(tq-8.15)*5)*math.cos((tq-8.15)*9); tilt=-3*math.exp(-(tq-8.15)*3)
    Mh=Lt@J('head')@about(tilt+rec,(500,425)); pose['head']=Mh
    pose['crown']=Mh@about(tr('cr')*.5,(500,185))
    order=['cloak','skirt_L','skirt_R','torso','armR_up','armR_fore','armL_up','armL_fore','head','crown']
    Cn=layerM(t,1.0)@F2S
    hand=None
    # crown detach & hand
    td=8.15
    if t>=6.3:
        tip0=np.array([960.,219.])
        if t<7.4: u=sm((t-6.3)/1.1); tip=np.array([lerp(-350,905,u),lerp(380,236,u)]); mode='open'
        elif t<8.15: tip=tip0+np.array([0,0])+np.array([tr('hx')*.8,tr('hy')*.8]); mode='pinch'
        else:
            u=min(1,(t-8.15)/.85); tip=tip0+np.array([14*math.sin(min(1,u*4)*math.pi*.5)*(1-u),0])+np.array([-1900*u**2.2,-120*u**2.2]); mode='pinch'
        hand=(tip,mode)
    detached=t>=td
    ang=-25*sm((t-td)/.8)*0
    for n in order:
        if n=='crown' and detached:
            tip,_=hand; pv=np.array(P['crown']['pivot'])-np.array(P['crown']['origin'])
            rr=P['crown']['scale']; Mc=T(*tip)@Rot(-30*min(1,(t-td)/.7)+hrand('cj',pi)[0]*4)@Sc(S/rr*1.0)@T(-pv[0]*rr,-pv[1]*rr)
            # crown drawn in hand layer below
            continue
        blit(cv,img(n),Cn@part_M(n,pose[n]))
    # eyes glow
    gi=eyes_int(t)
    if gi>.02:
        g=img('eye_glow'); 
        for ex,ey in P['head']['eyes']:
            c=(Cn@pose['head']@np.array([ex,ey,1.]))[:2]; sz=(34+26*gi)*cam(t)[0]*.9
            gg=g.resize((int(sz*2),int(sz*2)),Image.BILINEAR); a=gg.getchannel('A').point(lambda v:int(v*min(1,gi)))
            gg.putalpha(a); cv.alpha_composite(gg,(int(c[0]-sz),int(c[1]-sz))) if 0<c[0]<W and 0<c[1]<H else None
            core=Image.new('RGBA',(2,2)); 
    # embers
    d=ImageDraw.Draw(cv); Ce=layerM(t,1.12)
    for k in range(60):
        r=np.random.default_rng(k); x0,y0=r.uniform(-200,2100),r.uniform(0,1300); vy=r.uniform(25,80); vx=r.uniform(-10,18)
        x=x0+vx*tq+10*math.sin(tq*2+k); y=(y0-vy*tq)%1300-100
        q=(Ce@np.array([x,y,1.]))[:2]; sz=r.uniform(2,5)*cam(t)[0]*(0.7+.3*hrand('em',k,pi)[0])
        col=(217,176,74) if k%3==0 else (200,40,30)
        d.polygon([(q[0],q[1]-sz),(q[0]+sz,q[1]),(q[0],q[1]+sz),(q[0]-sz,q[1])],fill=col+(255,))
    # near foreground
    blit(cv,img('bg_near'),layerM(t,1.5)@bgo)
    # human hand + crown
    if hand:
        tip,mode=hand; hn='hand_'+mode; hp=P[hn]; pv=(np.array(hp['pivot'])-np.array(hp['origin']))*hp['scale']
        hs=.58; rot=-6+4*math.sin(tq*9)*0+hrand('hr',pi)[0]*1.2
        Mhd=layerM(t,1.15)@T(*tip)@Rot(rot)@Sc(hs)@T(-pv[0],-pv[1])
        if detached:
            pass
        # hand tip given in scene coords: convert via layer 1.15 (tip already in world)
        if detached:
            cr=img('crown'); cp=P['crown']; cpv=(np.array(cp['pivot'])-np.array(cp['origin']))*cp['scale']
            Mc=layerM(t,1.15)@T(*tip)@Rot(-30*min(1,(t-td)/.7)+hrand('cj',pi)[0]*4)@Sc(S/cp['scale']*1.15)@T(-cpv[0],-cpv[1])
            blit(cv,cr,Mc)
        blit(cv,img(hn),Mhd)
    return post(cv,i)

_pp={}
def post(cv,i):
    if 'p' not in _pp:
        r=np.random.default_rng(1)
        from wc_lib import vnoise
        n=vnoise(W,H,90,60,seed=1,octaves=3); fib=vnoise(W,H,3,40,seed=2)
        pn=.55*n+.45*fib; yy,xx=np.mgrid[0:H,0:W]
        rr=np.hypot((xx-W/2)/(W/2),(yy-H/2)/(H/2)); vig=1-.62*np.clip(rr-.35,0,1.2)**1.8
        _pp['p']=(pn.astype(np.float32),vig.astype(np.float32))
        _pp['g']=[np.random.default_rng(50+k).normal(0,.028,(H,W)).astype(np.float32) for k in range(3)]
    pn,vig=_pp['p']; a=np.asarray(cv.convert('RGB')).astype(np.float32)/255
    lift=np.array([.11,.085,.055],np.float32)*(.5+pn)[...,None]
    a=1-(1-a)*(1-lift)                       # old paper tone in blacks
    a=a*(0.9+.1*pn)[...,None]
    a=a*vig[...,None]
    a=a+_pp['g'][(i//2)%3][...,None]
    a=np.clip(a,0,1)
    return Image.fromarray((a*255).astype(np.uint8))

def job(i):
    frame(i).save(f'{SCR}/f{i:04d}.png',compress_level=1); return i
if __name__=='__main__':
    sys.path.insert(0,HERE); os.makedirs(SCR,exist_ok=True)
    n=int(DUR*FPS); only=os.environ.get('WC_FRAMES')
    idx=[int(x) for x in only.split(',')] if only else range(n)
    with Pool(4) as p: list(p.imap_unordered(job,idx))
    if not only:
        subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i',f'{SCR}/f%04d.png','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','medium',EP+'/woodcut-test.mp4'],check=True)
