"""Woodcut / paper-cutout procedural drawing helpers (PIL + numpy only)."""
import math, numpy as np
from PIL import Image, ImageDraw, ImageFilter

BLACK=(11,11,11); RED=(179,19,27); DRED=(84,10,15); GOLD=(217,176,74); DGOLD=(120,84,14)
BONE=(232,220,192); PAPER=(222,206,170); WHITE=(246,240,222)

def vnoise(w,h,cx,cy=None,seed=0,octaves=1):
    cy=cy or cx
    rng=np.random.default_rng(seed); out=np.zeros((h,w),np.float32); amp=1.; tot=0.
    for o in range(octaves):
        ax=max(1,int(cx/(2**o))); ay=max(1,int(cy/(2**o)))
        gw,gh=w//ax+3,h//ay+3
        g=rng.random((gh,gw)).astype(np.float32)
        im=Image.fromarray(g,'F').resize((gw*ax,gh*ay),Image.BICUBIC)
        out+=np.asarray(im)[:h,:w]*amp; tot+=amp; amp*=.5
    return out/tot

def chaikin(p,n):
    p=np.asarray(p,float)
    for _ in range(n):
        q=np.roll(p,-1,0); p=np.stack([.75*p+.25*q,.25*p+.75*q],1).reshape(-1,2)
    return p

def roughen(p,step,jit,rng):
    out=[]; N=len(p)
    for i in range(N):
        a=p[i]; b=p[(i+1)%N]; k=max(1,int(np.hypot(*(b-a))/step))
        for t in np.arange(k)/k: out.append(a+(b-a)*t)
    out=np.array(out); return out+rng.normal(0,jit,out.shape)

def star(cx,cy,r,rot=0,n=5,inner=.42):
    pts=[]
    for i in range(n*2):
        a=rot+i*math.pi/n-math.pi/2; rr=r if i%2==0 else r*inner
        pts.append((cx+rr*math.cos(a),cy+rr*math.sin(a)))
    return pts

class Cv:
    def __init__(s,bbox,seed=0,pad=22,K=3,down=2):
        x0,y0,x1,y1=bbox; s.K=K; s.down=down; s.R=K/down; s.pad=pad
        s.ox=x0-pad; s.oy=y0-pad
        s.W=int(math.ceil((x1-x0+2*pad)/down)*down); s.H=int(math.ceil((y1-y0+2*pad)/down)*down)
        s.w=s.W*K; s.h=s.H*K
        s.img=Image.new('RGBA',(s.w,s.h),(0,0,0,0)); s.d=ImageDraw.Draw(s.img)
        s.rng=np.random.default_rng(seed); s.seed=seed; s._grid=None
    def P(s,pts): return (np.array(pts,float)-[s.ox,s.oy])*s.K
    def prep(s,pts,smooth=0,rough=1.0):
        p=s.P(pts)
        if smooth: p=chaikin(p,smooth)
        if rough: p=roughen(p,s.K*5,rough*s.K*.6,s.rng)
        return p
    def poly(s,pts,col,smooth=0,rough=1.0,alpha=255,mask=False):
        p=s.prep(pts,smooth,rough); t=[tuple(q) for q in p]
        s.d.polygon(t,fill=tuple(col)+(alpha,))
        if mask: return s.pmask(p)
    def pmask(s,p):
        m=Image.new('L',(s.w,s.h),0); ImageDraw.Draw(m).polygon([tuple(q) for q in p],fill=255)
        return np.asarray(m)>127
    def mask_poly(s,pts,smooth=0,rough=0):
        return s.pmask(s.prep(pts,smooth,rough))
    def line(s,pts,w,col,smooth=0,rough=.6):
        p=s.P(pts)
        if smooth:
            for _ in range(smooth):
                q=p; n=np.empty((len(q)*2-2,2)); 
                n[0::2]=.75*q[:-1]+.25*q[1:]; n[1::2]=.25*q[:-1]+.75*q[1:]
                p=np.vstack([q[:1],n,q[-1:]])
        if rough: p=p+s.rng.normal(0,rough*s.K*.5,p.shape)
        s.d.line([tuple(q) for q in p],fill=tuple(col)+(255,),width=max(1,int(w*s.K)),joint='curve')
        r=w*s.K/2
        for q in (p[0],p[-1]): s.d.ellipse([q[0]-r,q[1]-r,q[0]+r,q[1]+r],fill=tuple(col)+(255,))
    def capsule(s,p0,r0,p1,r1,col,mask=False):
        a=np.array(p0,float); b=np.array(p1,float); d=b-a; L=np.hypot(*d)+1e-6; n=np.array([-d[1],d[0]])/L
        pts=[a+n*r0,b+n*r1]+[b+(n*math.cos(t)+d/L*math.sin(t))*r1 for t in np.linspace(0,math.pi,8)[1:-1]]
        pts+=[b-n*r1,a-n*r0]+[a-(n*math.cos(t)+d/L*math.sin(t))*r0 for t in np.linspace(0,math.pi,8)[1:-1]]
        return s.poly(pts,col,smooth=0,rough=.5,mask=mask)
    def ellipse(s,c,rx,ry,col,rot=0,mask=False,n=40):
        pts=[(c[0]+rx*math.cos(t)*math.cos(rot)-ry*math.sin(t)*math.sin(rot),c[1]+rx*math.cos(t)*math.sin(rot)+ry*math.sin(t)*math.cos(rot)) for t in np.linspace(0,2*math.pi,n,endpoint=False)]
        return s.poly(pts,col,smooth=0,rough=.5,mask=mask)
    def grid(s):
        if s._grid is None:
            yy,xx=np.mgrid[0:s.h,0:s.w]; s._grid=(xx.astype(np.float32),yy.astype(np.float32))
        return s._grid
    def noise(s,cx,cy=None,seed=0,oct=1):
        return vnoise(s.w,s.h,int(cx*s.K),int((cy or cx)*s.K),s.seed*7+seed,oct)
    def rim(s,m,width=14):
        im=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(width*s.K/2))
        return (1-np.asarray(im).astype(np.float32)/255)*m  # high near edges
    def hatch(s,m,angle,spacing,field,col,warp=None):
        xx,yy=s.grid(); a=math.radians(angle)
        u=(xx*math.cos(a)+yy*math.sin(a))/s.K
        if warp is not None: u=u+warp
        ph=u/spacing; ph=ph-np.floor(ph)
        line=(ph<field)&m
        arr=np.array(s.img); arr[line]=tuple(col)+(255,)
        s.img=Image.fromarray(arr); s.d=ImageDraw.Draw(s.img)
    def radial_hatch(s,m,center,nrays,field,col,seed=0):
        xx,yy=s.grid(); cx,cy=(np.array(center)-[s.ox,s.oy])*s.K
        ang=np.arctan2(yy-cy,xx-cx)/(2*math.pi)*nrays
        ang=ang+(s.noise(40,40,seed)-.5)*1.6
        ph=ang-np.floor(ang); line=(ph<field)&m
        arr=np.array(s.img); arr[line]=tuple(col)+(255,)
        s.img=Image.fromarray(arr); s.d=ImageDraw.Draw(s.img)
    def stamp(s,polys,col,clip):
        m=Image.new('L',(s.w,s.h),0); dd=ImageDraw.Draw(m)
        for p in polys: dd.polygon([tuple(q) for q in s.P(p)],fill=255)
        mm=(np.asarray(m)>127)&clip
        arr=np.array(s.img); arr[mm]=tuple(col)+(255,)
        s.img=Image.fromarray(arr); s.d=ImageDraw.Draw(s.img)
    def alpha(s): return np.asarray(s.img)[...,3]>127

    def texture(s,arr,woodgrain=True):
        """woodcut flecks + grain on dark pixels; arr uint8 HxWx4 (ss)."""
        rgb=arr[...,:3].astype(np.float32); dark=rgb.sum(-1)<150
        n=s.noise(16,1.6,seed=3)         # horizontal streaks
        fl=(n>.80)&dark&(arr[...,3]>0)
        n2=s.noise(3,3,seed=4); fl|=(n2>.93)&dark
        rgb[fl]=rgb[fl]*0+np.array([88,80,66])
        g=s.noise(2.5,2.5,seed=5); rgb*= (0.92+0.16*g)[...,None]
        if woodgrain:
            wg=s.noise(60,5,seed=6,oct=2); rgb*= (0.94+0.12*np.abs(np.sin(wg*30)))[...,None]
        arr[...,:3]=np.clip(rgb,0,255).astype(np.uint8); return arr

    def finish(s,path,edge=2.4,paper=3.4,shadow=(5,7,7),border=True,tex=True):
        K=s.K; arr=np.array(s.img); A=Image.fromarray(arr[...,3])
        if tex: arr=s.texture(arr)
        Am=np.asarray(A)>127
        out=Image.new('RGBA',(s.w,s.h),(0,0,0,0))
        if border:
            nz=(s.noise(7,7,seed=9)-.5)*70
            bl=np.asarray(A.filter(ImageFilter.GaussianBlur(paper*K*.75))).astype(np.float32)
            dil=(bl>10)&((bl+nz)>34)
            dil|=Am
            # shadow
            sh=Image.fromarray((dil*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(K*2.6))
            sh=np.roll(np.asarray(sh),(int(shadow[1]*K),int(shadow[0]*K)),(0,1))
            shl=np.zeros((s.h,s.w,4),np.uint8); shl[...,3]=(sh*.6).astype(np.uint8)
            out=Image.alpha_composite(out,Image.fromarray(shl))
            pg=s.noise(2.5,2.5,seed=11)
            pap=np.zeros((s.h,s.w,4),np.uint8)
            pap[...,:3]=(np.array(PAPER)[None,None,:]*(0.88+.2*pg)[...,None]).astype(np.uint8); pap[...,3]=dil*255
            out=Image.alpha_composite(out,Image.fromarray(pap))
        # ink outline inside the cutout
        nz2=(s.noise(5,5,seed=13)-.5)*90
        bl2=np.asarray(A.filter(ImageFilter.GaussianBlur(edge*K*.55))).astype(np.float32)
        inner=(bl2+nz2)>232
        edgem=Am&~inner
        arr[edgem]=(BLACK[0],BLACK[1],BLACK[2],255)
        out=Image.alpha_composite(out,Image.fromarray(arr))
        out=out.convert('RGBa').resize((s.W*K//s.down,s.H*K//s.down),Image.LANCZOS).convert('RGBA')
        out.save(path); return out
