"""Draw Nyx (parts), hell-cave parallax layers, human hand -> episodes/_test-woodcut/assets/"""
import os, sys, json, math, numpy as np
sys.path.insert(0,os.path.dirname(__file__))
from wc_lib import *
OUT=os.path.join(os.path.dirname(__file__),'..','..','episodes','_test-woodcut','assets')
os.makedirs(OUT,exist_ok=True)
parts={}
def mir(pts): return [(1000-x,y) for x,y in pts]
def reg(name,cv,pivot,parent,z):
    parts[name]=dict(file=name+'.png',origin=[cv.ox,cv.oy],size=[cv.W*cv.K//cv.down,cv.H*cv.K//cv.down],
                     pivot=list(pivot),parent=parent,z=z,scale=cv.R)

def stars(cv,m,n,seed,rmin=5,rmax=10):
    rng=np.random.default_rng(seed); ys,xs=np.nonzero(m[::6,::6]); polys=[]
    for _ in range(n):
        i=rng.integers(len(xs)); x=xs[i]*6/cv.K+cv.ox; y=ys[i]*6/cv.K+cv.oy
        polys.append(star(x,y,rng.uniform(rmin,rmax),rng.uniform(0,1)))
    cv.stamp(polys,GOLD,m)

def cloth(cv,m,base_hi=BONE,spacing=9,angle=82,k=1.5,seed=1,hi=.7):
    r=cv.rim(m,18); n=cv.noise(70,90,seed,2)
    f=np.clip(r*k+(n-.5)*1.3-.12,0,hi)
    wp=(cv.noise(80,80,seed+3)-.5)*40
    cv.hatch(m,angle,spacing,f,base_hi,wp)

# ---------- Nyx parts ----------
def cloak():
    cv=Cv((130,390,870,1250),seed=1)
    pts=[(380,410),(500,395),(620,410),(740,700),(870,1150),(830,1235),(790,1190),(720,1240),(650,1195),(560,1245),(500,1200),(430,1245),(350,1195),(280,1240),(210,1190),(170,1235),(130,1150),(260,700)]
    m=cv.poly(pts,RED,smooth=1,rough=1.4,mask=True)
    r=cv.rim(m,60); n=cv.noise(60,80,2,2)
    cv.hatch(m,78,10,np.clip(.15+r*1.1+(n-.5)*.9,0,.85),BLACK,(cv.noise(90,90,4)-.5)*50)
    cv.hatch(m,78,22,np.clip((n-.55)*2,0,.3),GOLD,(cv.noise(90,90,4)-.5)*50)
    cv.finish(OUT+'/cloak.png'); reg('cloak',cv,(500,420),None,0)

def skirt(side):
    cv=Cv((250,640,510,1250),seed=2+side)
    pts=[(425,648),(505,648),(508,1240),(470,1215),(440,1250),(400,1210),(360,1245),(320,1205),(285,1235),(262,1170),(300,1000),(360,820)]
    if side: 
        cv=Cv((490,640,750,1250),seed=5); pts=mir(pts)
    m=cv.poly(pts,BLACK,smooth=1,rough=1.3,mask=True)
    # red hem lining
    hem=cv.mask_poly([(x,y) for x,y in pts],0,0)
    yy=cv.grid()[1]/cv.K+cv.oy; red=m&(yy>1175)
    arr=np.array(cv.img); arr[red]=RED+(255,); cv.img=Image.fromarray(arr); cv.d=ImageDraw.Draw(cv.img)
    cloth(cv,m,seed=7+side,angle=84,k=1.7); stars(cv,m&(yy<1170),14,11+side)
    cv.finish(OUT+f'/skirt_{"R" if side else "L"}.png'); reg('skirt_'+('R' if side else 'L'),cv,(500,650),'torso',1)

def torso():
    cv=Cv((385,410,615,700),seed=8)
    m=cv.poly([(395,425),(500,415),(605,425),(592,520),(568,640),(500,652),(432,640),(408,520)],BLACK,smooth=1,rough=1.2,mask=True)
    v=cv.poly([(448,420),(552,420),(500,570)],RED,rough=1.2,mask=True)
    cv.hatch(v,60,7,np.clip(cv.rim(v,25)*1.3,0,.7),BLACK)
    cv.line([(448,420),(500,570),(552,420)],4,GOLD,rough=.8)
    cloth(cv,m&~v,seed=12,angle=75); stars(cv,m&~v,9,21,4,8)
    cv.poly([(412,622),(588,622),(590,664),(410,664)],GOLD,rough=1.5)
    cv.hatch(cv.mask_poly([(412,622),(588,622),(590,664),(410,664)]),0,6,np.full((cv.h,cv.w),.35,np.float32),DGOLD)
    cv.ellipse((500,643),17,17,BLACK); cv.ellipse((500,643),10,10,GOLD)
    cv.finish(OUT+'/torso.png'); reg('torso',cv,(500,640),None,3)

def hand(cv,wrist,d,spread=1.0,col=BONE):
    """draw a bone hand from wrist along direction d (radians)."""
    ux,uy=math.cos(d),math.sin(d); w=np.array(wrist,float); u=np.array([ux,uy]); n=np.array([-uy,ux])
    cv.ellipse(tuple(w+u*26),26,22,col,rot=d)
    for ang,ln in [(-.38,36),(-.13,46),(.12,44),(.36,34)]:
        a=d+ang*spread; v=np.array([math.cos(a),math.sin(a)]); b=w+u*40+n*ang*40
        e=b+v*ln; mid=b+v*ln*.5
        cv.capsule(b,8,mid,6.5,col) if False else None
        cv.capsule(tuple(b),8,tuple(e),5.5,col)
    a=d+1.0*spread; v=np.array([math.cos(a),math.sin(a)]); b=w+u*14+n*20
    cv.capsule(tuple(b),9,tuple(b+v*34),6,col)

def arm(side):
    sx=lambda x: x if side==0 else 1000-x
    S=(sx(408),446); E=(sx(335),612); Wr=(sx(292),755)
    # upper
    cv=Cv((min(S[0],E[0])-50,400,max(S[0],E[0])+50,660),seed=30+side)
    m=cv.capsule(S,42,E,34,BLACK,mask=True)
    cv.poly([(S[0]-sx(0)*0+(-20 if side==0 else 20),S[1]-20),(E[0],E[1]),(E[0]+10,E[1]-5)],BLACK,rough=0)
    cloth(cv,m,seed=40+side,angle=70 if side==0 else 110,k=1.6)
    stars(cv,m,3,50+side,4,7)
    cv.finish(OUT+f'/arm{"RL"[side]}_up.png'); reg(f'arm{"RL"[side]}_up',cv,S,'torso',4)
    # forearm + hand
    cv=Cv((min(E[0],Wr[0])-70,560,max(E[0],Wr[0])+70,880),seed=60+side)
    d=math.atan2(Wr[1]-E[1],Wr[0]-E[0]); n=np.array([-math.sin(d),math.cos(d)])
    e=np.array(E,float); w=np.array(Wr,float)
    sl=[tuple(e+n*34),tuple(w+n*58),tuple(w-n*58),tuple(e-n*34)]
    lin=[tuple(w+n*58),tuple(w+(w-e)*.0+n*58+(w-e)/np.hypot(*(w-e))*14),tuple(w+(w-e)/np.hypot(*(w-e))*14-n*58),tuple(w-n*58)]
    hand(cv,tuple(w+(w-e)/np.hypot(*(w-e))*6),d)
    m=cv.poly(sl,BLACK,smooth=0,rough=1.2,mask=True)
    cv.poly(lin,RED,rough=1)
    cv.ellipse(tuple(e),34,34,BLACK)
    cloth(cv,m,seed=70+side,angle=math.degrees(d)+0,k=1.5)
    # bone hand shading
    hm=(np.array(cv.img)[...,:3].astype(int)-np.array(BONE)).__abs__().sum(-1)<20
    cv.hatch(hm,35,6,np.clip(cv.rim(hm,10)*1.6,0,.6),BLACK)
    cv.finish(OUT+f'/arm{"RL"[side]}_fore.png'); reg(f'arm{"RL"[side]}_fore',cv,E,f'arm{"RL"[side]}_up',5)

def head():
    cv=Cv((340,125,660,440),seed=90)
    hood=[(500,138),(548,160),(576,215),(580,285),(600,350),(645,418),(560,424),(500,436),(440,424),(355,418),(400,350),(420,285),(424,215),(452,160)]
    m=cv.poly(hood,BLACK,smooth=2,rough=1.2,mask=True)
    cloth(cv,m,seed=91,angle=80,k=1.6)
    fm=cv.ellipse((500,268),64,88,(26,24,24),mask=True)
    r=cv.rim(fm,30); cv.hatch(fm,90,5,np.clip(r*1.1+.05,0,.6),BONE,(cv.noise(40,40,5)-.5)*14)
    # veil folds below eyes
    low=fm&(cv.grid()[1]/cv.K+cv.oy>272)
    cv.hatch(low,62,7,np.clip(.35+(cv.noise(30,30,6)-.5),0,.6),BONE,(cv.noise(30,30,8)-.5)*20)
    cv.line([(437,215),(440,285),(470,345),(500,360),(530,345),(560,285),(563,215)],4,GOLD,smooth=2)
    for sx_ in (-1,1):
        cx=500+sx_*34
        eye=[(cx-sx_*20,252),(cx-sx_*4,238),(cx+sx_*18,246),(cx+sx_*2,258)]
        cv.poly([(cx-sx_*24,236),(cx+sx_*22,240),(cx+sx_*22,244),(cx-sx_*24,250)],BLACK,rough=.5)
        cv.poly(eye,WHITE,smooth=2,rough=.3)
    cv.finish(OUT+'/head.png'); reg('head',cv,(500,425),'torso',6)
    parts['head']['eyes']=[[466,247],[534,247]]

def crown():
    cv=Cv((430,60,570,200),seed=95)
    big=cv.ellipse((500,122),68,68,GOLD,mask=True)
    # carve inner circle by erasing
    arr=np.array(cv.img); inner=cv.ellipse((500,92),56,56,GOLD,mask=True)
    arr=np.array(Image.new('RGBA',(cv.w,cv.h),(0,0,0,0))); cv.img=Image.fromarray(arr); cv.d=ImageDraw.Draw(cv.img)
    m=big&~inner
    arr=np.array(cv.img); arr[m]=GOLD+(255,); cv.img=Image.fromarray(arr); cv.d=ImageDraw.Draw(cv.img)
    cv.poly([(455,180),(545,180),(555,200),(445,200)],GOLD,rough=1)
    mm=cv.alpha()
    cv.hatch(mm,40,6,np.clip(cv.rim(mm,18)*1.4,0,.7),DGOLD)
    cv.hatch(mm,-50,12,np.clip((cv.noise(30,30,2)-.6)*2,0,.4),BONE)
    cv.poly(star(500,125,10),BONE,rough=.3)
    cv.finish(OUT+'/crown.png'); reg('crown',cv,(500,185),'head',7)

def eyeglow():
    n=240; y,x=np.mgrid[0:n,0:n]; r=np.hypot(x-n/2,y-n/2)/(n/2)
    a=np.clip(1-r,0,1)**2.2
    im=np.zeros((n,n,4),np.uint8); im[...,:3]=(255,240,200); im[...,3]=(a*255).astype(np.uint8)
    Image.fromarray(im).save(OUT+'/eye_glow.png')

# ---------- human hand ----------
def human_hand(pinch):
    cv=Cv((0,60,900,360),seed=120+pinch,pad=10)
    wrist=(560,210)
    sl=[(0,90),(300,130),(560,165),(575,260),(300,290),(0,340)]
    m=cv.poly(sl,(92,12,18),smooth=0,rough=1.6,mask=True)
    r=cv.rim(m,40); cv.hatch(m,8,8,np.clip(.2+r*1.2+(cv.noise(60,60,3)-.5),0,.8),BLACK,(cv.noise(70,70,5)-.5)*30)
    cv.hatch(m,-10,20,np.clip((cv.noise(50,50,9)-.55)*1.5,0,.3),RED)
    cv.line([(548,165),(560,262)],9,GOLD,rough=.6)
    # palm
    cv.ellipse((628,212),52,42,BONE,rot=.1)
    if pinch:
        tip=(790,228)
        cv.capsule((660,190),15,(738,182),11,BONE); cv.capsule((738,182),11,tip,8,BONE)       # index
        cv.capsule((655,238),17,(725,252),12,BONE); cv.capsule((725,252),12,tip,8,BONE)       # thumb
        for i,(y0,l) in enumerate([(205,60),(222,56),(238,48)]):
            cv.capsule((660,y0),11,(700+l*.2,y0+34),9,BONE); cv.capsule((700+l*.2,y0+34),9,(665+i*6,y0+50),7,BONE)
        piv=tip
    else:
        tip=(850,120)
        cv.capsule((660,185),15,(750,150),10,BONE); cv.capsule((750,150),10,tip,7,BONE)
        cv.capsule((665,230),16,(735,290),12,BONE); cv.capsule((735,290),12,(800,320),8,BONE)
        for i,(y0,ang) in enumerate([(200,-.25),(215,-.05),(232,.15)]):
            b=np.array((665,y0)); e=b+np.array([math.cos(ang),math.sin(ang)])*100
            cv.capsule(tuple(b),11,tuple(e),6,BONE)
        piv=tip
    hm=(np.abs(np.array(cv.img)[...,:3].astype(int)-np.array(BONE)).sum(-1)<20)
    cv.hatch(hm,35,9,np.clip(cv.rim(hm,14)*1.1-.1,0,.4),BLACK)
    cv.finish(OUT+f'/hand_{"pinch" if pinch else "open"}.png')
    parts['hand_'+('pinch' if pinch else 'open')]=dict(file=f'hand_{"pinch" if pinch else "open"}.png',origin=[cv.ox,cv.oy],size=[cv.W*cv.K//cv.down,cv.H*cv.K//cv.down],pivot=list(piv),scale=cv.R)

# ---------- backgrounds (layers 2200x1240 ; layer px == design px) ----------
LW,LH=2200,1240
def bgcv(seed): return Cv((0,0,LW,LH),seed=seed,pad=0,K=2,down=2)
def save_flat(cv,name,tex=True):
    arr=np.array(cv.img)
    if tex: arr=cv.texture(arr,woodgrain=False)
    im=Image.fromarray(arr).convert('RGBa').resize((LW,LH),Image.LANCZOS).convert('RGBA'); im.save(OUT+'/'+name)

def spikes(rng,x0,x1,y,dirn,hmin,hmax,step=(40,110)):
    pts=[]; x=x0
    while x<x1:
        w=rng.uniform(*step); pts+= [(x,y),(x+w*.5+rng.uniform(-8,8),y+dirn*rng.uniform(hmin,hmax))]; x+=w
    pts.append((x1,y)); return pts

def bg_far():
    cv=bgcv(200); rng=np.random.default_rng(3)
    cv.poly([(0,0),(LW,0),(LW,LH),(0,LH)],(14,4,6),rough=0)
    m=np.ones((cv.h,cv.w),bool); xx,yy=cv.grid(); c=(1100,700)
    r=np.hypot(xx/cv.K-c[0],(yy/cv.K-c[1])*1.15)
    arr=np.array(cv.img); 
    g=np.clip(1-r/1000,0,1); band=(g*4).astype(int)  # posterized glow
    cols=[(14,4,6),(52,8,12),(96,12,17),(150,16,24),(190,30,26)]
    for i,cc in enumerate(cols): arr[band==i,:3]=cc
    cv.img=Image.fromarray(arr); cv.d=ImageDraw.Draw(cv.img)
    cv.radial_hatch(m,c,120,np.clip(g*1.6-.25,0,.75),RED,seed=1)
    cv.radial_hatch(r<330,c,90,np.clip(1.2-r/330,0,.8)[...] if False else np.clip(1.2-r/330,0,.8),GOLD,seed=2) if False else None
    core=r<300; cv.radial_hatch(core,c,80,np.clip(1.25-r/300,0,.85),GOLD,seed=2)
    cv.radial_hatch(r<150,c,60,np.full(r.shape,.6,np.float32),BONE,seed=4)
    # far rock silhouettes
    x=-50; pts=[(-50,900)]
    while x<LW+50:
        pts+=[(x,rng.uniform(640,780)),(x+rng.uniform(30,70),rng.uniform(520,700))]; x+=rng.uniform(60,140)
    pts+=[(LW+50,900)]
    rm=cv.poly(pts,(30,6,10),rough=1.2,mask=True)
    cv.hatch(rm,-35,9,np.clip(.15+(cv.noise(50,50,3)-.4)*.8,0,.6),BLACK,(cv.noise(60,60,2)-.5)*20)
    cv.hatch(rm&(yy/cv.K<700),50,14,np.clip((cv.noise(30,30,6)-.55)*1.5,0,.4),RED)
    save_flat(cv,'bg_far.png')

def bg_river():
    cv=bgcv(210); rng=np.random.default_rng(5)
    top=[(0,820)]
    for x in range(0,LW+60,60): top.append((x,rng.uniform(790,850)))
    pts=top+[(LW,LH),(0,LH)]
    m=cv.poly(pts,BLACK,rough=1,mask=True); xx,yy=cv.grid()
    X=xx/cv.K; Y=yy/cv.K
    wp=(cv.noise(90,40,1,2)-.5)*70+np.sin(X/55+Y/18)*12
    depth=np.clip((Y-800)/440,0,1)
    cen=np.exp(-((X-1100)/380)**2)
    # red reflection lines near centre, cream lines elsewhere
    sp=lambda d:8+d*16
    f1=np.clip(.55*cen*(1-depth*.5)+ (cv.noise(30,20,3)-.5)*.4,0,.7)
    cv.hatch(m,90,12,f1,RED,wp*1.0)   # wavy horizontal-ish via warp on vertical coordinate
    arr=np.array(cv.img)
    f2=np.clip((cv.noise(60,25,4,2)-.5)*1.8+depth*.25,0,.5)
    cv.hatch(m,90,26,f2,BONE,wp*1.3+40)
    cv.hatch(m,90,18,np.clip(cen*.3*(cv.noise(40,20,9)>.5),0,.5),GOLD,wp)
    save_flat(cv,'bg_river.png')

def bg_mid():
    cv=bgcv(220); rng=np.random.default_rng(7)
    # left & right cave walls + ceiling with stalactites
    L=[(-20,-20),(-20,LH+20),(260,LH),(330,900),(250,740),(300,560),(215,420),(260,230)]
    L+=spikes(rng,260,820,200,1,70,330,(50,120))[::-1][::-1]
    L+=[(820,-20)]
    R=[(LW+20,-20),(LW+20,LH+20),(LW-260,LH),(LW-330,900),(LW-250,740),(LW-300,560),(LW-215,420),(LW-260,230)]
    R+=[(LW-x,y) for x,y in spikes(rng,260,820,200,1,70,330,(50,120))]+[(LW-820,-20)]
    mid=[(820,-20),(1380,-20)]
    cen=spikes(rng,820,1380,0,1,60,260,(50,110))
    # build ceiling polygon: top edge then spiky bottom edge
    ceil=[(-20,-20),(LW+20,-20)]+[(LW-x,y) for x,y in reversed(spikes(rng,0,500,120,1,90,380,(45,100)))][::1]+[(1500,240),(1100,150)]
    ceil+=[(LW-1700+x,y) for x,y in spikes(rng,0,800,200,1,80,360,(50,110))][::-1]
    cvl=[]
    for poly,sd in ((L,1),(R,2)):
        m=cv.poly(poly,BLACK,rough=1.6,mask=True)
        r=cv.rim(m,40); n=cv.noise(50,70,sd,2)
        cv.hatch(m,70 if sd==1 else 110,8,np.clip(r*1.5+(n-.5)*.8-.1,0,.8),RED,(cv.noise(60,60,sd)-.5)*25)
        cv.hatch(m,70 if sd==1 else 110,18,np.clip(r*.9+(n-.55)*1.2-.35,0,.35),BONE,(cv.noise(60,60,sd+3)-.5)*25)
    # ceiling band
    sp=[(-20,-20),(LW+20,-20),(LW+20,150)]
    xs=[]; x=LW+20
    while x>-20:
        w=rng.uniform(50,120); sp+=[(x-w*.5,rng.uniform(220,520) if rng.random()<.5 else rng.uniform(120,260)),(x-w,150)]; x-=w
    sp+=[(-20,150)]
    m=cv.poly(sp,BLACK,rough=1.4,mask=True); r=cv.rim(m,40)
    cv.hatch(m,100,9,np.clip(r*1.3+(cv.noise(50,50,8)-.5)*.6-.1,0,.8),RED,(cv.noise(60,60,5)-.5)*20)
    save_flat(cv,'bg_mid.png')

def bg_near():
    cv=bgcv(230); rng=np.random.default_rng(9)
    pts=[(-20,LH+20),(-20,880)]; x=-20
    while x<420:
        pts+=[(x+rng.uniform(20,50),rng.uniform(700,820)),(x+rng.uniform(55,90),rng.uniform(880,960))]; x+=90
    pts+=[(420,LH+20)]
    pts2=[(LW-x,y) for x,y in pts]
    for pp,sd in ((pts,1),(pts2,2)):
        m=cv.poly(pp,(8,8,8),rough=1.5,mask=True); r=cv.rim(m,28)
        cv.hatch(m,45,7,np.clip(r*1.2-.1,0,.6),RED,(cv.noise(40,40,sd)-.5)*18)
    # hanging stalactites top
    t=[(-20,-20)]; x=-20
    while x<LW+20:
        w=rng.uniform(70,150); t+=[(x+w/2,rng.uniform(60,230)),(x+w,-20 if False else 20)]; x+=w
    t+=[(LW+20,-20)]
    m=cv.poly(t,(8,8,8),rough=1.4,mask=True); r=cv.rim(m,25)
    cv.hatch(m,100,7,np.clip(r*1.2,0,.55),RED)
    save_flat(cv,'bg_near.png',tex=False)

if __name__=='__main__':
    which=sys.argv[1:] or ['nyx','hand','bg']
    if 'nyx' in which:
        cloak(); skirt(0); skirt(1); torso(); arm(0); arm(1); head(); crown(); eyeglow()
    if 'hand' in which: human_hand(0); human_hand(1)
    if 'bg' in which: bg_far(); bg_river(); bg_mid(); bg_near()
    pj=OUT+'/parts.json'
    old=json.load(open(pj)) if os.path.exists(pj) else {}
    old.update(parts); json.dump(old,open(pj,'w'),indent=1)
    print('done',list(parts))
