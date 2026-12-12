#!/usr/bin/env python3
"""Marsyas test 10s, B8-dark style. pycairo -> raw BGRA -> ffmpeg. Usage: render.py out.mp4"""
import cairo, math, sys, subprocess, random
W,H,FPS,DUR=1080,1920,30,10
OUT="#24120a"          # brown outline
def sm(x): x=max(0,min(1,x)); return x*x*x*(x*(6*x-15)+10)   # smootherstep ease-in-out
def seg(t,a,b): return sm((t-a)/(b-a))
def lerp(a,b,u): return a+(b-a)*u
def hexc(h,a=1):
    h=h.lstrip('#'); return (int(h[0:2],16)/255,int(h[2:4],16)/255,int(h[4:6],16)/255,a)
def rgb(c,a=None): return (c[0],c[1],c[2],c[3] if a is None else a)
def shade(c,k): return (c[0]*k,c[1]*k,c[2]*k,c[3])

# v2 helpers in new_parts below
def capsule(p,a,b,w):
    def f(c):
        dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1; ang=math.atan2(dy,dx)
        c.arc(a[0],a[1],w,ang+math.pi/2,ang+3*math.pi/2); c.arc(b[0],b[1],w*p,ang-math.pi/2,ang+math.pi/2); c.close_path()
    return f
def ik(sh,tg,l1,l2,bend):
    dx,dy=tg[0]-sh[0],tg[1]-sh[1]; d=min(math.hypot(dx,dy),l1+l2-1); d=max(d,abs(l1-l2)+1)
    a=math.atan2(dy,dx); c=(l1*l1+d*d-l2*l2)/(2*l1*d); c=max(-1,min(1,c)); b=math.acos(c)*bend
    el=(sh[0]+l1*math.cos(a+b),sh[1]+l1*math.sin(a+b))
    # hand pos along second segment
    a2=math.atan2(tg[1]-el[1],tg[0]-el[0]); h=(el[0]+l2*math.cos(a2),el[1]+l2*math.sin(a2))
    return el,h

# ---------- palette ----------
SKIN=hexc("#c98a5a"); SKIN_D=hexc("#a86a42"); FUR=hexc("#5a3a26"); HAIR=hexc("#3a1e12")
CLOTH=hexc("#8a2a2c"); WOOD=hexc("#c79a4a"); GOLD=hexc("#f0b846")

# ---------- backgrounds (prebaked, origin offset) ----------
OX,OY,SW,SH_=-400,-300,1880,2500
def newlayer():
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,SW,SH_); c=cairo.Context(s); c.translate(-OX,-OY); return s,c
def poly(c,pts,col,lw=0,close=True):
    c.new_path(); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    if close: c.close_path()
    c.set_source_rgba(*col); 
    if lw: c.fill_preserve(); c.set_line_width(lw); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgba(*hexc(OUT)); c.stroke()
    else: c.fill()
def hills(c,y0,amp,col,seed,lw=0,x0=-400,x1=1500,step=60):
    r=random.Random(seed); pts=[(x0,2300)]
    ph=[r.random()*6 for _ in range(3)]
    x=x0
    while x<=x1:
        y=y0+amp*(math.sin(x/260+ph[0])*0.6+math.sin(x/110+ph[1])*0.3+math.sin(x/53+ph[2])*0.1); pts.append((x,y)); x+=step
    pts.append((x1,2300)); poly(c,pts,col,lw)
def bake_mid():  # meadow + trees seen through cave mouth
    s,c=newlayer()
    hills(c,1400,40,hexc("#1f3a3a"),5,6); 
    r=random.Random(8)
    for x in range(-300,1400,150):  # tree silhouettes w/ outline
        h=r.uniform(220,380); y=1400+25*math.sin(x/120)
        poly(c,[(x-10,y),(x-6,y-h*.45),(x+6,y-h*.45),(x+10,y)],hexc("#1a1c1c"),5)
        for k in range(4):
            cx=x+r.uniform(-45,45); cy=y-h*.45-k*40*r.random()-30; rr=r.uniform(50,85)
            c.new_path(); c.arc(cx,cy,rr,0,6.3); c.set_source_rgba(*hexc("#27474a")); c.fill_preserve(); c.set_line_width(6); c.set_source_rgba(*hexc(OUT)); c.stroke()
    hills(c,1520,30,hexc("#2a4a3c"),6,7)
    return s
#### v2 ####
# ===== v2 parts: spliced into render.py by patch.py =====
CURZ=1.3
def LW(): return max(2.6,4.6*(1.4/CURZ)**0.7)
def cel(ctx,path,col,sh=0.62,lw=5,sd=(16,20),outline=True,shadow=True,rim=(1,.66,.3,.5),rimw=7,sh2=None):
    ctx.new_path(); path(ctx); ctx.set_source_rgba(*col); ctx.fill()
    ctx.save(); ctx.new_path(); path(ctx); ctx.clip()
    if shadow:
        for k,(kk,mul) in enumerate([(sh,1.0)]+([(sh2,1.9)] if sh2 else [])):
            ctx.new_path(); ctx.rectangle(-3000,-3000,6000,6000)
            ctx.translate(-sd[0]*mul,-sd[1]*mul); path(ctx); ctx.translate(sd[0]*mul,sd[1]*mul)
            ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); ctx.set_source_rgba(*shade(col,kk)); ctx.fill()
    if rim:
        ctx.new_path(); ctx.rectangle(-3000,-3000,6000,6000)
        ctx.translate(rimw,rimw*0.3); path(ctx); ctx.translate(-rimw,-rimw*0.3)
        ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); ctx.set_source_rgba(*rim); ctx.fill()
    ctx.restore()
    if outline:
        ctx.new_path(); path(ctx); ctx.set_line_width(LW()); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_source_rgba(*hexc(OUT)); ctx.stroke()
def pline(c,pts,w,col):
    c.new_path(); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgba(*col); c.stroke()
def hand(c,hp,ang,grip=1.0):
    ux,uy=math.cos(ang),math.sin(ang); px,py=-uy,ux
    pc=(hp[0]+ux*5,hp[1]+uy*5)
    cel(c,lambda cc:cc.arc(pc[0],pc[1],15,0,6.3),SKIN,0.68,sd=(5,5),rimw=4)
    for k in (-1,0,1):
        b=(pc[0]+ux*9+px*k*8.5,pc[1]+uy*9+py*k*8.5); tp=(b[0]+ux*(13+2*(k==0)),b[1]+uy*(13+2*(k==0)))
        cel(c,capsule(0.9,b,tp,6.2),SKIN,0.68,sd=(3,3),rim=None)
    b=(pc[0]-px*12,pc[1]-py*12); tp=(b[0]+ux*14-px*4,b[1]+uy*14-py*4)
    cel(c,capsule(0.85,b,tp,6.8),SKIN,0.68,sd=(3,3),rim=None)
    pline(c,[(pc[0]+ux*10+px*4,pc[1]+uy*10+py*4),(pc[0]+ux*20+px*4,pc[1]+uy*20+py*4)],2.2,hexc(OUT,.6))
def thin_arm(c,sh,el,h):
    cel(c,capsule(0.68,sh,el,17),SKIN,0.66,sd=(9,6),rimw=5)
    cel(c,capsule(0.58,el,h,11.5),SKIN,0.66,sd=(7,5),rimw=4)
    c.new_path(); c.arc(el[0],el[1],11,0,6.3); c.set_source_rgba(*SKIN); c.fill()
    # cuff / bracer
    q=(lerp(el[0],h[0],0.78),lerp(el[1],h[1],0.78))
    pline(c,[q,(q[0]+0.001,q[1]+0.001)],0.1,hexc(OUT))

def fold_lines(c,lines,col,w=3.4):
    for ln in lines:
        c.new_path(); c.move_to(*ln[0]); c.curve_to(*ln[1],*ln[2],*ln[3]); c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*col); c.stroke()

def marsyas(c,t):
    lift=seg(t,3.05,4.35); dip=math.sin(math.pi*seg(t,2.7,3.25)); lower=seg(t,5.5,6.9)
    up=lift*(1-lower)
    shake=seg(t,5.6,6.4)*(1-seg(t,8.5,10))*math.sin(t*38)*2.2
    fear=seg(t,5.2,6.2); conf=seg(t,2.6,3.6)*(1-fear)
    breath=math.sin(t*2.3)*0.5+0.5; sway=math.sin(t*1.1)*5
    recoil=seg(t,5.6,6.8); step=seg(t,7.0,8.1)
    lean=lerp(0,-14,recoil)+dip*-4+(-16*step)
    bob=breath*5+dip*6
    wind=math.sin(t*2.0)+0.5*math.sin(t*4.1+1)
    ground=1540
    c.save(); c.translate(540+sway*0.4-30*step,0)
    # cast shadow on floor, thrown right/away from the setting sun on the left
    c.save(); c.translate(70,ground+10); c.scale(1,.12); c.arc(0,0,300,0,6.3); c.restore(); c.set_source_rgba(0,0,0,.42); c.fill()
    c.save(); c.translate(130,ground+14); c.scale(1,.09); c.arc(0,0,210,0,6.3); c.restore(); c.set_source_rgba(0,0,0,.3); c.fill()
    # --- goat legs: thigh -> knee -> reversed hock -> cannon -> cloven hoof ---
    def leg(side):
        hip=(side*52,1130-bob*0.4); knee=(side*88+lean*0.2,1285); hock=(side*52+lean*0.35,1420); fet=(side*66+lean*0.5,ground-34)
        cel(c,capsule(0.5,hip,knee,44),FUR,0.6,sd=(16,0),sh2=0.45,rimw=8)
        cel(c,capsule(0.42,knee,hock,23),FUR,0.6,sd=(10,0),rimw=6)
        cel(c,capsule(0.8,hock,fet,13),FUR,0.6,sd=(7,0),rimw=4)
        # fur tufts at hock/knee
        for p,dr in ((knee,side),(hock,-side)):
            def tuft(cc,p=p,dr=dr): cc.move_to(p[0]-10,p[1]-6); cc.line_to(p[0]+dr*30,p[1]+4); cc.line_to(p[0]+dr*8,p[1]+22); cc.line_to(p[0]-10,p[1]+14); cc.close_path()
            cel(c,tuft,hexc("#6e4a32"),0.65,sd=(4,4),rim=None)
        for hs in (-1,1):
            def hf(cc,hs=hs):
                x0=fet[0]+hs*3; cc.move_to(x0-(hs<0)*14-(hs>0)*0,fet[1]-2); cc.line_to(x0+(hs>0)*14,fet[1]-2)
                cc.line_to(x0+hs*18+(hs>0)*6,ground+6); cc.line_to(x0+hs*2-(hs<0)*6,ground+6); cc.close_path()
            cel(c,hf,hexc("#2a1c18"),0.7,sd=(4,3),rimw=3)
    leg(-1); leg(1)
    # --- loincloth with fold groups ---
    sw=wind*10
    def cloth(cc):
        cc.move_to(-92,1110); cc.line_to(92,1110); cc.curve_to(110+sw*.4,1190,120+sw,1250,100+sw*1.4,1300)
        for i in range(5):
            x=100+sw*1.4-(i+1)*40; cc.line_to(x+20,1300+(14 if i%2 else -2)+sw*.4)
        cc.curve_to(-120+sw,1250,-105,1180,-92,1110); cc.close_path()
    cel(c,cloth,CLOTH,0.62,sd=(20,0),sh2=0.5,rimw=9)
    c.save(); c.new_path(); cloth(c); c.clip()
    fold_lines(c,[((-50,1118),(-60,1180),(-58,1240),(-66+sw,1300)),((-8,1118),(-10,1190),(-6,1250),(-14+sw,1306)),((38,1118),(48,1180),(50,1240),(58+sw,1304))],hexc("#3a0e12",.55),4)
    fold_lines(c,[((-28,1125),(-32,1190),(-30,1240),(-36+sw,1296))],hexc("#e06a4a",.35),3)
    c.restore()
    cel(c,capsule(1,(-96,1118),(96,1118),14),hexc("#e0a63c"),0.7,sd=(0,6),rimw=6)
    pline(c,[(-70,1112),(70,1112)],2.4,hexc("#fff0b0",.6))
    # --- torso ---
    top=960-bob*0.6
    def torso(cc):
        cc.move_to(-92,top); cc.curve_to(-70,top-18,70,top-18,92,top); cc.curve_to(100,1030,82,1090,76,1125); cc.line_to(-76,1125); cc.curve_to(-82,1090,-100,1030,-92,top); cc.close_path()
    c.save(); c.translate(lean*0.5,0); cel(c,torso,SKIN,0.72,sd=(16,0),rimw=8)
    c.save(); c.new_path(); torso(c); c.clip()
    for sdx in (-1,1):   # pecs, ribs, abs as cel groups
        c.new_path(); c.arc(sdx*40,top+58,30,0.15,2.95); c.set_line_width(4.5); c.set_source_rgba(*hexc(OUT,.5)); c.stroke()
    fold_lines(c,[((0,top+22),(0,top+60),(0,top+90),(0,top+124))],hexc(OUT,.45),4)
    for yy in (top+110,top+140): pline(c,[(-36,yy),(-8,yy+4)],3.4,hexc(OUT,.35)); pline(c,[(36,yy),(8,yy+4)],3.4,hexc(OUT,.35))
    # diagonal sash with folds
    def sash(cc):
        cc.move_to(-96,top-6); cc.line_to(-40,top-14); cc.curve_to(10,top+50,60,top+110,100,top+158); cc.line_to(100,top+205); cc.curve_to(40,top+150,-30,top+90,-96,top+66); cc.close_path()
    cel(c,sash,CLOTH,0.6,sd=(14,10),sh2=0.5,rimw=6)
    c.save(); c.new_path(); sash(c); c.clip()
    fold_lines(c,[((-70,top+4),(-20,top+30),(30,top+90),(70,top+150)),((-80,top+34),(-30,top+55),(20,top+115),(60,top+180))],hexc("#3a0e12",.5),4)
    fold_lines(c,[((-60,top-4),(-10,top+22),(35,top+78),(80,top+138))],hexc("#e06a4a",.4),3)
    c.restore(); c.restore()
    # gold shoulder brooch
    cel(c,lambda cc:cc.arc(-70,top+12,16,0,6.3),hexc("#e8b040"),0.7,sd=(5,5),rimw=4)
    c.new_path(); c.arc(-75,top+7,5,0,6.3); c.set_source_rgba(1,.95,.7,.85); c.fill()
    c.restore()
    # --- flute (aulos) pose: held to the SIDE of the mouth so the face stays clear ---
    apex=(lerp(4,40,up)+lean*0.5+shake, lerp(1085,872-4*breath,up)+dip*8-bob*0.5+shake*0.6)
    L=235; aA=lerp(-0.34,0.60,up); aB=lerp(0.34,0.30,up)
    tubes=[(apex,(apex[0]+L*math.sin(aA),apex[1]+L*math.cos(aA))),(apex,(apex[0]+L*math.sin(aB),apex[1]+L*math.cos(aB)))]
    fa=lerp(0.62,0.55,up); fb=lerp(0.42,0.93,up)
    handpts=[(apex[0]+fa*L*math.sin(aA),apex[1]+fa*L*math.cos(aA)),(apex[0]+fb*L*math.sin(aB),apex[1]+fb*L*math.cos(aB))]
    shs=[(-90+lean*0.5,top+22),(90+lean*0.5,top+22)]
    hx=lean*0.9+math.sin(t*1.3)*2; hy=790-bob*0.8+dip*5
    tilt=lerp(0,0.02,breath)+lerp(0,-0.1,fear)*seg(t,5.6,7)+lean*0.002
    cel(c,capsule(1,(lean*0.6,top-30),(hx*0.9,hy+70),34),SKIN_D,0.8,sd=(10,0))
    e0,h0=ik(shs[0],handpts[0],125,125,1)
    e1,h1=ik(shs[1],handpts[1],125,120,-1)
    thin_arm(c,shs[0],e0,h0)
    for i,(a,b) in enumerate(tubes):
        cel(c,capsule(1,a,b,13),WOOD,0.65,sd=(5,0),sh2=0.5,rimw=4)
        for f in (0.35,0.6,0.85):
            p=(lerp(a[0],b[0],f),lerp(a[1],b[1],f)); c.new_path(); c.arc(p[0],p[1],3.5,0,6.3); c.set_source_rgba(*hexc(OUT)); c.fill()
        for f in (0.2,0.5,0.78):  # bands
            p=(lerp(a[0],b[0],f),lerp(a[1],b[1],f)); an=math.atan2(b[1]-a[1],b[0]-a[0])+math.pi/2
            pline(c,[(p[0]-13*math.cos(an),p[1]-13*math.sin(an)),(p[0]+13*math.cos(an),p[1]+13*math.sin(an))],3,hexc("#6a4420",.8))
        c.new_path(); c.arc(b[0],b[1],17,0,6.3); c.set_source_rgba(*hexc("#8a5a2a")); c.fill(); c.set_source_rgba(*hexc(OUT)); c.set_line_width(LW()); c.arc(b[0],b[1],17,0,6.3); c.stroke()
    thin_arm(c,shs[1],e1,h1)
    hand(c,h0,math.atan2(h0[1]-e0[1],h0[0]-e0[0])+0.5*up); hand(c,h1,math.atan2(h1[1]-e1[1],h1[0]-e1[0])+0.4*up)
    # --- head ---
    c.save(); c.translate(hx,hy); c.rotate(tilt)
    def hairback(cc):
        s1=wind*7; cc.move_to(-100,-20); cc.curve_to(-150+s1,-110,-90,-190,0,-185); cc.curve_to(90,-190,150+s1,-110,100,-20); cc.curve_to(120+s1*1.3,40,130+s1*1.8,80,100+s1*2,110); cc.curve_to(60,40,-60,40,-100+s1*2,110); cc.curve_to(-130+s1*1.8,80,-120+s1*1.3,40,-100,-20); cc.close_path()
    cel(c,hairback,HAIR,0.7,sd=(14,0),rimw=8)
    for sd_ in (-1,1):
        def horn(cc,sd=sd_):
            cc.move_to(sd*38,-150); cc.curve_to(sd*62,-205,sd*98,-225,sd*112,-262); cc.curve_to(sd*86,-250,sd*50,-228,sd*20,-170); cc.close_path()
        cel(c,horn,hexc("#d8c9a0"),0.7,sd=(6,6),sh2=0.6,rimw=4)
        for f in (0.3,0.55): pline(c,[(sd_*(40+f*60),-160-f*85),(sd_*(60+f*60),-150-f*80)],2.5,hexc("#8a7a58",.8))
    fl=math.sin(t*3.1)*0.05+fear*0.14
    for sd_ in (-1,1):
        def ear(cc,sd=sd_):
            cc.move_to(sd*84,-26); cc.curve_to(sd*130,-45,sd*170,-85-fl*200,sd*210,-100-fl*300); cc.curve_to(sd*180,-30,sd*140,20,sd*92,48); cc.close_path()
        cel(c,ear,SKIN,0.68,sd=(8,8),rimw=6)
        def inner(cc,sd=sd_):
            cc.move_to(sd*98,-24); cc.curve_to(sd*130,-48,sd*160,-70-fl*150,sd*186,-84-fl*250); cc.curve_to(sd*160,-20,sd*130,10,sd*100,26); cc.close_path()
        c.new_path(); inner(c); c.set_source_rgba(*hexc("#b8564a",.55)); c.fill()
    def face(cc):
        cc.move_to(-84,-70); cc.curve_to(-96,-5,-80,70,-44,105); cc.curve_to(-20,130,20,130,44,105); cc.curve_to(80,70,96,-5,84,-70); cc.curve_to(60,-125,-60,-125,-84,-70); cc.close_path()
    cel(c,face,SKIN,0.72,sd=(11,4),rimw=7)
    # cheeks
    for sd_ in (-1,1):
        c.new_path(); c.save(); c.translate(sd_*56,40); c.scale(1,.6); c.arc(0,0,20,0,6.3); c.restore(); c.set_source_rgba(*hexc("#e0604a",0.28+0.14*fear)); c.fill()
    def beard(cc):
        s1=wind*3; cc.move_to(-76,40); cc.curve_to(-70,100,-40,160+s1,0,185); cc.curve_to(40,160+s1,70,100,76,40); cc.curve_to(46,66,20,72,0,66); cc.curve_to(-20,72,-46,66,-76,40); cc.close_path()
    cel(c,beard,HAIR,0.7,sd=(10,8),rimw=7)
    c.save(); c.new_path(); beard(c); c.clip()
    for k in range(6):
        x=-52+k*21; fold_lines(c,[((x,70),(x-6,110),(x+4,140),(x*0.5,178+wind*3))],hexc("#7a5034",.55),3)
    for k in range(3):
        x=-30+k*30; fold_lines(c,[((x,80),(x+4,110),(x-4,140),(x*0.6,170))],hexc("#150a06",.55),3.4)
    c.restore()
    def fringe(cc):
        cc.move_to(-90,-60); cc.curve_to(-70,-150,70,-150,90,-60); cc.curve_to(60,-100,30,-84,0,-96); cc.curve_to(-30,-84,-60,-100,-90,-60); cc.close_path()
    cel(c,fringe,HAIR,0.7,sd=(8,6),rimw=6)
    for k,(cx,cy) in enumerate([(-110,-110),(-60,-170),(0,-185),(60,-170),(110,-110)]):
        o=math.sin(t*2.2+k*1.3)*5+wind*4; cx2=cx+o*0.6; cy2=cy+o*0.3
        cel(c,lambda cc,cx2=cx2,cy2=cy2:cc.arc(cx2,cy2,30,0,6.3),HAIR,0.62,sd=(10,12),sh2=0.45,rimw=7)
        c.new_path(); c.arc(cx2-2,cy2-2,17,3.6,5.1); c.set_line_width(4); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc("#8a5a38",.85)); c.stroke()
        c.new_path(); c.arc(cx2+4,cy2+3,9,0.2,3.6); c.set_line_width(3); c.set_source_rgba(*hexc(OUT,.7)); c.stroke()
    # eyes
    ey=-22
    blink=1-(0.9*max(0,1-abs((t%3.4)-1.7)*14))
    open_=lerp(lerp(0.55,0.62,conf),1.25,fear)*blink
    for sd_ in (-1,1):
        ex=sd_*36; rx=19+fear*3; ry=17*open_
        c.new_path(); c.save(); c.translate(ex,ey); c.scale(1,ry/rx); c.arc(0,0,rx,0,6.3); c.restore(); c.set_source_rgba(.97,.94,.88,1); c.fill_preserve(); c.set_line_width(LW()*0.9); c.set_source_rgba(*hexc(OUT)); c.stroke()
        # shaded lash-side of the white
        px=lerp(0,5,seg(t,6.0,7.0))+math.sin(t*20)*fear*0.8
        pr=lerp(9.5,6,fear)
        c.save(); c.new_path(); c.save(); c.translate(ex,ey); c.scale(1,ry/rx); c.arc(0,0,rx,0,6.3); c.restore(); c.clip()
        c.new_path(); c.arc(ex+px,ey,pr+3.5,0,6.3); c.set_source_rgba(*hexc("#8a5226")); c.fill()
        c.new_path(); c.arc(ex+px,ey,pr,0,6.3); c.set_source_rgba(*hexc("#160a05")); c.fill()
        c.new_path(); c.arc(ex+px+3,ey-4,3.4,0,6.3); c.set_source_rgba(1,1,1,.95); c.fill()
        c.new_path(); c.arc(ex+px-3,ey+4,1.6,0,6.3); c.set_source_rgba(1,1,1,.6); c.fill()
        c.restore()
        # heavy upper lid (droops when confident, lifts when afraid) + lower lid line
        lid=ey-ry+(1-open_)*4
        c.new_path(); c.move_to(ex-rx-3,ey-ry*0.2); c.curve_to(ex-rx*0.5,lid-7,ex+rx*0.5,lid-7,ex+rx+3,ey-ry*0.2); c.set_line_width(LW()*1.5); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc(OUT)); c.stroke()
        c.new_path(); c.move_to(ex-rx*.7,ey+ry+6); c.curve_to(ex-rx*.3,ey+ry+9,ex+rx*.3,ey+ry+9,ex+rx*.7,ey+ry+6); c.set_line_width(2.6); c.set_source_rgba(*hexc(OUT,.5)); c.stroke()
        inner_y=-50-12*fear+4*conf-0; outer_y=lerp(-56,-66,conf)+8*fear
        c.new_path(); c.move_to(sd_*12,inner_y-2*(1-fear)); c.curve_to(sd_*30,lerp(inner_y,outer_y,.5)-6,sd_*50,outer_y-4,sd_*64,outer_y+lerp(2,10,fear))
        c.set_line_width(13); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc(OUT)); c.stroke()
    c.new_path(); c.move_to(0,-6); c.curve_to(11,18,11,30,-2,34); c.set_line_width(LW()); c.set_source_rgba(*hexc(OUT,.75)); c.stroke()
    c.new_path(); c.arc(8,28,7,0,6.3); c.set_source_rgba(*hexc("#e8b080",.5)); c.fill()
    my=62; c.new_path()
    if fear>0.02 and t>5.4:
        w=lerp(22,17,fear); hh=lerp(2,15,fear)
        c.save(); c.translate(0,my+4); c.scale(1,hh/w); c.arc(0,0,w,0,6.3); c.restore(); c.set_source_rgba(*hexc("#3a0e10")); c.fill_preserve(); c.set_line_width(LW()); c.set_source_rgba(*hexc(OUT)); c.stroke()
    elif up>0.6 and t<5.6:
        c.arc(8,my,9,0,6.3); c.set_source_rgba(*hexc("#3a0e10")); c.fill_preserve(); c.set_line_width(LW()); c.set_source_rgba(*hexc(OUT)); c.stroke()
    else:
        c.move_to(-28,my); c.curve_to(-10,my+8+10*conf,14,my+4+8*conf,34,my-6-10*conf); c.set_line_width(7); c.set_source_rgba(*hexc(OUT)); c.stroke()
    if fear>0.3:
        c.new_path(); c.save(); c.translate(100,-60+((t-5.6)*40)%90); c.move_to(0,-14); c.curve_to(10,2,9,12,0,12); c.curve_to(-9,12,-10,2,0,-14); c.restore()
        c.set_source_rgba(*hexc("#bfe3f0",.85*fear)); c.fill()
    c.restore(); c.restore()

import numpy as np
from PIL import Image, ImageFilter
def blur_surface(s,rad):
    w,h=s.get_width(),s.get_height()
    im=Image.frombuffer('RGBA',(w,h),bytes(s.get_data()),'raw','BGRA',s.get_stride(),1).filter(ImageFilter.GaussianBlur(rad))
    arr=bytearray(im.tobytes('raw','BGRA')); return cairo.ImageSurface.create_for_data(arr,cairo.FORMAT_ARGB32,w,h,w*4),arr
KEEP=[]
def cloud(c,x,y,w,h,seed):
    r=random.Random(seed)
    def blobs(dx=0,dy=0,k=1.0):
        c.new_path()
        n=6
        for i in range(n):
            cx=x+w*(i+.5)/n+dx; rr=h*(0.55+0.45*math.sin(math.pi*(i+.5)/n))*k*r.uniform(.85,1.1); c.new_sub_path(); c.arc(cx,y+dy-rr*.3,rr,0,6.3)
        c.rectangle(x+dx,y+dy-h*.2,w,h*.5)
    r.seed(seed); blobs(); c.set_source_rgba(*hexc("#6a2c48",.9)); c.fill()
    r.seed(seed); blobs(-6,-9,.93); c.set_source_rgba(*hexc("#c8584a",.85)); c.fill()
    r.seed(seed); blobs(-14,-20,.8); c.set_source_rgba(*hexc("#f09a52",.8)); c.fill()
def bake_far():
    s,c=newlayer()
    g=cairo.LinearGradient(0,-300,0,1250)
    for o,h in [(0,"#0b1a2c"),(.35,"#1d2f4a"),(.6,"#5a2c3e"),(.8,"#a03a30"),(1,"#e08a3a")]: g.add_color_stop_rgb(o,*hexc(h)[:3])
    c.set_source(g); c.paint()
    rg=cairo.RadialGradient(300,1150,10,300,1150,700); rg.add_color_stop_rgba(0,*hexc("#ffd36a",.95)); rg.add_color_stop_rgba(.25,*hexc("#f0903a",.5)); rg.add_color_stop_rgba(1,*hexc("#a03a30",0))
    c.set_source(rg); c.paint()
    c.arc(300,1170,95,0,6.3); c.set_source_rgba(*hexc("#ffe08a")); c.fill()
    r=random.Random(3)
    for _ in range(60):
        c.arc(r.uniform(-300,1400),r.uniform(-250,500),r.uniform(1,2.4),0,6.3); c.set_source_rgba(1,.95,.8,r.uniform(.3,.8)); c.fill()
    for i,(x,y,w,h) in enumerate([(60,700,520,60),(640,560,460,50),(-150,930,420,48),(700,880,420,52),(200,470,380,36)]): cloud(c,x,y,w,h,i+4)
    hills(c,1230,50,hexc("#3a2a48"),1,0); hills(c,1330,45,hexc("#2a2540"),2,0)
    return s
def bake_cave():
    s,c=newlayer(); r=random.Random(11)
    g=cairo.LinearGradient(0,-300,0,1700); g.add_color_stop_rgb(0,*hexc("#050c12")[:3]); g.add_color_stop_rgb(1,*hexc("#0c1820")[:3])
    c.set_source(g); c.paint()   # dark mortar / gaps
    y=-300; row=0
    while y<1560:
        h=r.uniform(120,175); x=-400-r.uniform(0,200)
        while x<1480:
            w=r.uniform(150,290); lit=max(0,min(1,1-(x+w/2+100)/900))
            base=(0.13+0.20*lit+r.uniform(-.02,.03), 0.22+0.17*lit+r.uniform(-.02,.03), 0.26+0.08*lit+r.uniform(-.02,.03))
            x0,y0,x1,y1=x+6,y+6,x+w-4,y+h-4
            pts=[(x0+r.uniform(0,8),y0+r.uniform(0,6)),(x1-r.uniform(0,8),y0+r.uniform(0,6)),(x1+r.uniform(-6,3),y1-r.uniform(0,8)),(x0+r.uniform(-3,6),y1)]
            poly(c,pts,(*base,1),0)
            # top lit edge + bottom shade
            c.save(); c.new_path(); c.move_to(*pts[0])
            for p in pts[1:]: c.line_to(*p)
            c.close_path(); c.clip()
            c.rectangle(x0-5,y0-3,w+10,16); c.set_source_rgba(1,.78,.45,0.10+0.22*lit); c.fill()
            c.rectangle(x0-5,y1-22,w+10,30); c.set_source_rgba(0.02,0.03,0.06,.38); c.fill()
            # mottled stone patches
            for _ in range(5):
                c.new_path(); c.save(); c.translate(r.uniform(x0,x1),r.uniform(y0,y1)); c.scale(1,.5); c.arc(0,0,r.uniform(14,40),0,6.3); c.restore()
                c.set_source_rgba(*(( .9,.6,.4,.07) if r.random()<.5 else (0,0,.03,.12))); c.fill()
            c.restore()
            poly(c,pts,hexc(OUT,.0),0); c.new_path(); c.move_to(*pts[0])
            for p in pts[1:]: c.line_to(*p)
            c.close_path(); c.set_line_width(4); c.set_source_rgba(*hexc(OUT,.85)); c.stroke()
            if r.random()<.45:  # crack
                px,py=r.uniform(x0+20,x1-20),y0+r.uniform(5,20); cr=[(px,py)]
                for _ in range(r.randint(3,5)): px+=r.uniform(-22,22); py+=r.uniform(14,34); cr.append((px,py))
                pline(c,cr,3.2,hexc("#04080c",.9)); pline(c,[(a+3,b) for a,b in cr],1.6,hexc("#ffc080",.18))
            if r.random()<.18:  # moss
                c.new_path(); c.save(); c.translate(r.uniform(x0,x1),y1-6); c.scale(1,.35); c.arc(0,0,r.uniform(24,50),3.14,6.28); c.restore(); c.set_source_rgba(*hexc("#3a5a34",.7)); c.fill()
            x+=w
        y+=h; row+=1
    # warm low sun from the left, cool dark to the right
    g=cairo.LinearGradient(-400,0,1100,0); g.add_color_stop_rgba(0,*hexc("#f0903a",.34)); g.add_color_stop_rgba(.5,*hexc("#c05a3a",.10)); g.add_color_stop_rgba(1,*hexc("#050a14",.45))
    c.rectangle(-400,-300,1880,2500); c.set_source(g); c.fill()
    # arch opening
    c.save(); c.set_operator(cairo.OPERATOR_CLEAR)
    c.new_path(); c.move_to(-60,1560); c.line_to(-60,900); c.curve_to(-60,420,150,230,330,230); c.curve_to(520,230,640,470,640,900); c.line_to(640,1560); c.close_path(); c.fill(); c.restore()
    c.new_path(); c.move_to(-60,1560); c.line_to(-60,900); c.curve_to(-60,420,150,230,330,230); c.curve_to(520,230,640,470,640,900); c.line_to(640,1560)
    c.set_line_width(14); c.set_source_rgba(*hexc(OUT)); c.stroke()
    for x,h in [(90,150),(180,95),(260,190),(410,120),(500,170),(570,90)]:
        poly(c,[(x-34,230),(x+34,235),(x+6,235+h)],hexc("#16303c"),5)
        pline(c,[(x-28,236),(x+2,235+h-10)],3,hexc("#f0a060",.4))
    c.new_path(); c.move_to(640,1500); c.line_to(640,900); c.curve_to(640,470,520,230,330,230)
    c.set_line_width(10); c.set_source_rgba(*hexc("#f0903a",.55)); c.stroke()
    # floor (flagstones)
    g=cairo.LinearGradient(0,1490,0,2000); g.add_color_stop_rgba(0,*hexc("#4a3438",1)); g.add_color_stop_rgba(1,*hexc("#0c1218",1))
    c.rectangle(-400,1490,1880,900); c.set_source(g); c.fill()
    c.new_path(); c.move_to(-400,1490); c.line_to(1480,1490); c.set_line_width(7); c.set_source_rgba(*hexc(OUT)); c.stroke()
    for _ in range(34):
        x=r.uniform(-300,1400); y=r.uniform(1520,1990); poly(c,[(x,y),(x+r.uniform(60,160),y-6),(x+r.uniform(70,170),y+18),(x+10,y+28)],hexc("#3a3a46",.8),4)
    return s
def bake_fore():
    s,c=newlayer(); r=random.Random(5)
    def pillar(x0,x1,lean):
        pts=[(x0,-300),(x1,-300),(x1+lean,2200),(x0+lean,2200)]
        poly(c,pts,hexc("#0e1a22"),6)
        c.save(); c.new_path(); c.move_to(*pts[0])
        for p in pts[1:]: c.line_to(*p)
        c.close_path(); c.clip()
        g=cairo.LinearGradient(x0,0,x1,0); g.add_color_stop_rgba(0,*hexc("#e0802e",.55)); g.add_color_stop_rgba(.22,*hexc("#e0802e",.0)); g.add_color_stop_rgba(1,0,0,0,.4)
        c.rectangle(x0-20,-300,x1-x0+60,2600); c.set_source(g); c.fill()
        y=-300
        while y<2200:
            h=r.uniform(190,260); pline(c,[(x0-10,y),(x1+10,y+r.uniform(-8,8))],5,hexc(OUT)); pline(c,[(x0,y+7),(x1,y+7)],3,hexc("#f0a060",.22))
            if r.random()<.6:
                px=r.uniform(x0+30,x1-30); cr=[(px,y)]
                for _ in range(4): px+=r.uniform(-18,18); cr.append((px,cr[-1][1]+r.uniform(25,55)))
                pline(c,cr,4,hexc("#04080c",.9))
            y+=h
        c.restore()
    pillar(-230,200,30); pillar(870,1290,-40)
    poly(c,[(-400,1860),(300,1760),(900,1830),(1480,1740),(1480,2200),(-400,2200)],hexc("#091218"),6)
    s2,arr=blur_surface(s,2.6); KEEP.append(arr); return s2
def bake_vig():
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(s)
    rg=cairo.RadialGradient(540,900,350,540,960,1250); rg.add_color_stop_rgba(0,0,0,0,0); rg.add_color_stop_rgba(1,0.02,0.02,0.05,.72)
    c.set_source(rg); c.paint(); return s
def bake_grain():
    rs=np.random.RandomState(4)
    n=rs.rand(H//2,W//2).astype(np.float32)
    im=Image.fromarray((n*255).astype(np.uint8)).resize((W,H),Image.BICUBIC)
    # brush-stroke feel: smear noise mostly along a diagonal-ish direction via two directional blurs
    a=np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)),dtype=np.float32)
    st=np.zeros_like(a)
    for k in range(-9,10,3): st+=np.roll(np.roll(rs.rand(H,W).astype(np.float32)*0+a,k,1),k//3,0)
    st/=7; st=(st-st.mean())/(st.std()+1e-6)
    v=np.clip(128+st*34,0,255).astype(np.uint8)
    spk=(rs.rand(H,W)>0.9992)
    rgba=np.zeros((H,W,4),np.uint8); rgba[...,0]=v; rgba[...,1]=v; rgba[...,2]=v; rgba[...,3]=255
    arr=bytearray(rgba[...,[2,1,0,3]].tobytes()); s=cairo.ImageSurface.create_for_data(arr,cairo.FORMAT_ARGB32,W,H,W*4); KEEP.append(arr)
    # sparkle grains (additive-ish) as separate surface
    g=np.zeros((H,W,4),np.uint8); ys,xs=np.nonzero(spk); 
    for y,x in zip(ys,xs):
        g[max(0,y-1):y+2,max(0,x-1):x+2]=(120,200,255,255)   # BGRA warm
    arr2=bytearray(g.tobytes()); s2=cairo.ImageSurface.create_for_data(arr2,cairo.FORMAT_ARGB32,W,H,W*4); KEEP.append(arr2)
    return s,s2
LAYERS=None

def leaf_shadows(c,t,cave):
    # multi-tier swaying leaf-blob shadows, masked to the wall (cave layer alpha)
    c.push_group()
    for tier,(n,sz,al,sp,seed) in enumerate([(16,95,.20,.5,31),(20,60,.26,.8,32),(14,36,.30,1.2,33)]):
        r=random.Random(seed)
        for i in range(n):
            bx=r.uniform(-300,1300); by=r.uniform(-250,1500); ph=r.uniform(0,6)
            x=bx+math.sin(t*0.6*sp+ph)*26+math.sin(t*1.3*sp+ph*2)*8; y=by+math.cos(t*0.5*sp+ph)*14
            c.save(); c.translate(x,y); c.rotate(r.uniform(0,6.3)+math.sin(t*0.7*sp+ph)*0.15)
            for k in range(5):
                a=k*1.25; c.save(); c.rotate(a); c.translate(sz*.55,0); c.scale(1.0,0.38); c.arc(0,0,sz*.5,0,6.3); c.restore()
            c.set_source_rgba(0.03,0.02,0.07,al); c.fill(); c.restore()
    c.set_operator(cairo.OPERATOR_DEST_IN); c.set_source_surface(cave,OX,OY); c.paint()
    c.pop_group_to_source(); c.paint()
def sun_dapple(c,t,cave):
    c.push_group()
    r=random.Random(44)
    for i in range(24):
        x=r.uniform(-300,900); y=r.uniform(-200,1450); ph=r.uniform(0,6)
        c.new_path(); c.save(); c.translate(x+math.sin(t*.5+ph)*18,y); c.rotate(.3+r.uniform(-.3,.3)); c.scale(1,.45); c.arc(0,0,r.uniform(28,70),0,6.3); c.restore()
        c.set_source_rgba(1,.72,.38,.10); c.fill()
    c.set_operator(cairo.OPERATOR_DEST_IN); c.set_source_surface(cave,OX,OY); c.paint()
    c.pop_group_to_source(); c.paint()

def apollo_shadow(c,t):
    a=seg(t,6.4,8.0)
    if a<=0: return
    grow=lerp(0.6,0.88,seg(t,6.6,9.6)); sway=math.sin(t*1.3)*4
    rg=cairo.RadialGradient(880,700,10,880,700,520); rg.add_color_stop_rgba(0,*hexc("#ffcf6a",.5*a)); rg.add_color_stop_rgba(1,*hexc("#f0903a",0)); c.set_source(rg); c.rectangle(300,-300,1200,2200); c.fill()
    c.save(); c.translate(880,1495); c.scale(-1,grow)
    def body(cc):
        cc.new_path(); cc.move_to(-70,0); cc.curve_to(-60,-300,-80,-700,-40,-900); cc.line_to(-34,-960+sway)
        cc.curve_to(-55,-1000,-45,-1090,0,-1095); cc.curve_to(48,-1090,55,-1000,34,-960); cc.line_to(40,-900)
        cc.curve_to(90,-820,140,-780,215,-860+sway)
        cc.line_to(235,-1000); cc.line_to(262,-1000); cc.line_to(262,-840); cc.line_to(215,-800)
        cc.curve_to(150,-700,90,-600,80,-300); cc.curve_to(95,-120,100,-40,120,0); cc.close_path()
    body(c); c.set_source_rgba(0.01,0.01,0.03,.97*a); c.fill()
    # gold rim on the edge facing the light (right side of wall -> light from right)
    c.save(); body(c); c.clip(); c.new_path(); c.rectangle(-400,-1300,1200,1400); c.translate(-9,0); body(c); c.translate(9,0)
    c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); c.restore()
    c.save(); body(c); c.set_line_width(7); c.set_source_rgba(*hexc('#ffc060',.75*a)); c.stroke(); c.restore()
    for k in range(9):
        ang=-math.pi/2+(k-4)*0.30; c.new_path(); c.move_to(80*math.cos(ang),-1030+80*math.sin(ang)); c.line_to(150*math.cos(ang),-1030+150*math.sin(ang))
        c.set_line_width(10); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(0.01,0.01,0.03,.97*a); c.stroke()
    # lyre silhouette held up: two curved arms, crossbar, yoke, strings
    lx,ly=248,-1010
    c.new_path(); c.move_to(lx-62,ly-120); c.curve_to(lx-80,ly+10,lx-40,ly+110,lx,ly+120); c.curve_to(lx+40,ly+110,lx+80,ly+10,lx+62,ly-120)
    c.set_line_width(20); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(0.01,0.01,0.03,.97*a); c.stroke()
    c.new_path(); c.move_to(lx-76,ly-118); c.line_to(lx+76,ly-118); c.set_line_width(16); c.stroke()
    c.new_path(); c.arc(lx,ly+112,28,0,6.3); c.fill()
    for k in range(5):
        x=lx-36+k*18; c.new_path(); c.move_to(x,ly-112); c.line_to(x*0.55+lx*0.45,ly+100); c.set_line_width(3); c.set_source_rgba(0.9,0.7,0.35,.7*a); c.stroke()
    c.restore()
    rg=cairo.RadialGradient(1250,700,20,1250,700,900); rg.add_color_stop_rgba(0,*hexc("#ffcf6a",.55*a)); rg.add_color_stop_rgba(1,*hexc("#f0903a",0))
    c.set_source(rg); c.rectangle(-400,-300,1880,2500); c.fill()

def grass(c,t,seedoff=0):
    r=random.Random(21+seedoff)
    for i in range(46):
        x=r.uniform(-250,1330); y=r.uniform(1780,1900); h=r.uniform(90,230); ph=r.uniform(0,6)
        sw=math.sin(t*1.7+ph+x/200)*14+math.sin(t*3.3+ph)*4
        c.new_path(); c.move_to(x-10,y+40); c.curve_to(x-6,y-h*.5,x+sw*.5,y-h*.8,x+sw,y-h); c.curve_to(x+sw*.5+10,y-h*.8,x+8,y-h*.4,x+10,y+40); c.close_path()
        c.set_source_rgba(*hexc(r.choice(["#13262a","#0f1f24","#1a3330"]))); c.fill_preserve(); c.set_line_width(4); c.set_source_rgba(*hexc(OUT)); c.stroke()
        pline(c,[(x-5,y+30),(x-3+sw*.3,y-h*.5),(x+sw*.8-2,y-h*.9)],2.5,hexc("#f0a050",.35))
def hang(c,t):
    # near-camera leafy branches in screen space, lightly blurred feel via soft alpha
    for side in (-1,1):
        r=random.Random(60+side); ox=0 if side<0 else 1080
        c.save(); c.translate(ox,-20); c.scale(-side,1)
        sw=math.sin(t*0.9+side)*10
        pts=[(-10,0),(110+sw*.3,70),(230+sw*.6,70),(330+sw,150)]
        c.new_path(); c.move_to(*pts[0]); c.curve_to(*pts[1],*pts[2],*pts[3]); c.set_line_width(14); c.set_source_rgba(*hexc("#1a120c")); c.stroke()
        for i in range(12):
            u=i/11; bx=lerp(0,330,u)+sw*u; by=lerp(0,150,u)+30*math.sin(u*3)
            for dr in (-1,1):
                ang=dr*(0.9+0.2*math.sin(t*1.4+i))+0.5; ln=r.uniform(70,120)
                c.save(); c.translate(bx,by); c.rotate(math.pi/2*0+ang+ 1.2*dr*0.5)
                c.move_to(0,0); c.curve_to(ln*.3,-22,ln*.7,-22,ln,0); c.curve_to(ln*.7,22,ln*.3,22,0,0)
                c.set_source_rgba(*hexc(r.choice(["#2a4a2e","#1e3a28","#3a5a30"]),.92)); c.fill_preserve(); c.set_line_width(4); c.set_source_rgba(*hexc(OUT)); c.stroke()
                pline(c,[(8,-3),(ln*.5,-9)],2.4,hexc("#f6b258",.55)); c.restore()
        c.restore()

def leaves(c,t):
    r=random.Random(77)
    for i in range(9):
        x0=r.uniform(-100,1180); sp=r.uniform(40,90); ph=r.uniform(0,10); y0=r.uniform(-100,1900)
        y=(y0+t*sp)%2100-150; x=x0+math.sin(t*1.2+ph)*50+t*28
        rot=t*r.uniform(-2,2)+ph
        c.save(); c.translate(x%1300-100,y); c.rotate(rot)
        c.move_to(-14,0); c.curve_to(-6,-14,6,-14,14,0); c.curve_to(6,12,-6,12,-14,0); c.set_source_rgba(*hexc(r.choice(["#a0602a","#d89a38","#7a2a2a"]),.9)); c.fill_preserve(); c.set_line_width(3); c.set_source_rgba(*hexc(OUT)); c.stroke(); c.restore()
def dust(c,t):
    r=random.Random(5)
    for i in range(30):
        x=(r.uniform(0,1080)+t*r.uniform(6,20)+math.sin(t+i)*14)%1080; y=(r.uniform(0,1920)-t*r.uniform(8,26))%1920
        c.new_path(); c.arc(x,y,r.uniform(1.5,3.5),0,6.3); c.set_source_rgba(1,.8,.4,r.uniform(.15,.5)); c.fill()

# ---------- camera ----------
def camera(t):
    # slow drift 0-7s (ease), then push-in 7-10s with accel + soft stop
    z=1.3+0.06*seg(t,0,7)
    z=z+ (2.6-z)*seg(t,6.9,9.8)
    fx=540+lerp(-18,18,seg(t,0,7))
    fy=1030+ (835-1030)*seg(t,6.9,9.8)
    return z,fx,fy
def draw_layer(c,surf,t,p,zk):
    z,fx,fy=camera(t); zl=1+(z-1)*zk
    c.save(); c.translate(540,960); c.scale(zl,zl); c.translate(-(540+(fx-540)*p),-(960+(fy-960)*p*(1 if zk>0.8 else 0.6)))
    c.set_source_surface(surf,OX,OY); c.get_source().set_filter(cairo.FILTER_GOOD); c.paint(); c.restore()
def frame(t,ctx,L):
    global CURZ
    z,fx,fy=camera(t); CURZ=z
    ctx.set_source_rgb(0,0,0); ctx.paint()
    draw_layer(ctx,L['far'],t,0.18,0.25)
    draw_layer(ctx,L['mid'],t,0.40,0.45)
    # cave layer (with shadow baked in live over it): need same transform
    draw_layer(ctx,L['cave'],t,0.7,0.8)
    ctx.save(); ctx.translate(540,960); zl=1+(z-1)*0.8; ctx.scale(zl,zl); ctx.translate(-(540+(fx-540)*0.7),-(960+(fy-960)*0.7*0.6)); leaf_shadows(ctx,t,L['cave']); sun_dapple(ctx,t,L['cave']); ctx.restore()
    ctx.save(); ctx.translate(540,960); zl=1+(z-1)*0.8; ctx.scale(zl,zl); ctx.translate(-(540+(fx-540)*0.7),-(960+(fy-960)*0.7*0.6)); apollo_shadow(ctx,t); ctx.restore()
    # character layer at 1:1 camera
    ctx.save(); ctx.translate(540,960); ctx.scale(z,z); ctx.translate(-fx,-fy)
    marsyas(ctx,t)
    # gold rim from the right on the character in last seconds
    ctx.restore()
    ctx.save(); ctx.translate(540,960); ctx.scale(z*1.18,z*1.18); ctx.translate(-(540+(fx-540)*1.3),-(960+(fy-960)*1.3))
    ctx.set_source_surface(L['fore'],OX,OY); ctx.paint(); grass(ctx,t); grass(ctx,t*1.12+3,1); ctx.restore()
    hang(ctx,t)
    leaves(ctx,t); dust(ctx,t)
    # warm light wash from the right, strengthens when Apollo arrives
    a=seg(t,6.8,9.0)
    rg=cairo.LinearGradient(1080,300,300,300); rg.add_color_stop_rgba(0,*hexc("#ffb84a",0.10+0.22*a)); rg.add_color_stop_rgba(1,*hexc("#ffb84a",0))
    ctx.set_source(rg); ctx.paint()
    ctx.set_source_surface(L['vig'],0,0); ctx.paint()
    ctx.save(); ctx.set_operator(cairo.OPERATOR_SOFT_LIGHT); ctx.set_source_surface(L['grain'],0,0); ctx.paint_with_alpha(0.22); ctx.restore()
    ctx.save(); ctx.set_operator(cairo.OPERATOR_ADD); ctx.set_source_surface(L['spark'],0,0); ctx.paint_with_alpha(0.22); ctx.restore()
    # fade from/to dark
    f=1-seg(t,0,0.4); 
    if f>0: ctx.set_source_rgba(0.02,0.03,0.05,f); ctx.paint()

def main():
    out=sys.argv[1]
    L={'far':bake_far(),'mid':bake_mid(),'cave':bake_cave(),'fore':bake_fore(),'vig':bake_vig()}
    L['grain'],L['spark']=bake_grain()
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); ctx=cairo.Context(s); ctx.set_antialias(cairo.ANTIALIAS_BEST)
    p=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","bgra","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
        "-c:v","libx264","-preset","medium","-crf","24","-pix_fmt","yuv420p","-movflags","+faststart",out],stdin=subprocess.PIPE)
    for i in range(FPS*DUR):
        ctx.save(); frame(i/FPS,ctx,L); ctx.restore(); s.flush(); p.stdin.write(bytes(s.get_data()))
    p.stdin.close(); p.wait()
main()
