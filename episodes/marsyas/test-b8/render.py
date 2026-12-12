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

# ---------- cel-shaded shape helper ----------
def cel(ctx,path,col,sh=0.62,lw=9,sd=(16,20),outline=True,shadow=True):
    path(ctx); ctx.set_source_rgba(*col); ctx.fill_preserve() if False else None
    ctx.new_path(); path(ctx); ctx.set_source_rgba(*col); ctx.fill()
    if shadow:
        ctx.save(); ctx.new_path(); path(ctx); ctx.clip()
        ctx.new_path(); ctx.rectangle(-3000,-3000,6000,6000)
        ctx.translate(-sd[0],-sd[1]); path(ctx); ctx.translate(sd[0],sd[1])
        ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
        ctx.set_source_rgba(*shade(col,sh)); ctx.fill(); ctx.restore()
    if outline:
        ctx.new_path(); path(ctx); ctx.set_line_width(lw); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_source_rgba(*hexc(OUT)); ctx.stroke()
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
def bake_far():
    s,c=newlayer()
    g=cairo.LinearGradient(0,-300,0,1250)
    for o,h in [(0,"#0b1a2c"),(.35,"#1d2f4a"),(.6,"#5a2c3e"),(.8,"#a03a30"),(1,"#e08a3a")]: g.add_color_stop_rgb(o,*hexc(h)[:3])
    c.set_source(g); c.paint()
    # sun glow + disc
    rg=cairo.RadialGradient(300,1150,10,300,1150,700); rg.add_color_stop_rgba(0,*hexc("#ffd36a",.95)); rg.add_color_stop_rgba(.25,*hexc("#f0903a",.5)); rg.add_color_stop_rgba(1,*hexc("#a03a30",0))
    c.set_source(rg); c.paint()
    c.arc(300,1170,95,0,6.3); c.set_source_rgba(*hexc("#ffe08a")); c.fill()
    r=random.Random(3)
    for _ in range(60):  # faint stars up top
        c.arc(r.uniform(-300,1400),r.uniform(-250,500),r.uniform(1,2.4),0,6.3); c.set_source_rgba(1,.95,.8,r.uniform(.3,.8)); c.fill()
    # clouds, flat bands
    for i,(x,y,w) in enumerate([(100,700,500),(700,560,420),(-100,900,380),(800,860,360)]):
        poly(c,[(x,y),(x+w*.2,y-24),(x+w*.6,y-30),(x+w,y),(x+w*.6,y+22),(x+w*.2,y+18)],hexc("#7a3040",.75))
    hills(c,1230,50,hexc("#3a2a48"),1,0); hills(c,1330,45,hexc("#2a2540"),2,0)
    return s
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
def bake_cave():  # cave frame + wall (shadow wall at right) + floor
    s,c=newlayer()
    # wall base
    g=cairo.LinearGradient(0,-300,0,1700); g.add_color_stop_rgb(0,*hexc("#0a1822")[:3]); g.add_color_stop_rgb(1,*hexc("#1c3340")[:3])
    c.set_source(g); c.paint()
    r=random.Random(11)
    # rock blocks pattern
    for _ in range(90):
        x=r.uniform(-400,1450); y=r.uniform(-300,1700); w=r.uniform(90,260); h=r.uniform(60,160)
        poly(c,[(x,y+r.uniform(0,12)),(x+w,y+r.uniform(0,12)),(x+w+r.uniform(-10,14),y+h),(x+r.uniform(-14,10),y+h)],hexc(r.choice(["#1c3340","#17303c","#21404a","#142a35"]),.9),4)
    # opening: arch revealing the outside (clear via operator)
    c.save(); c.set_operator(cairo.OPERATOR_CLEAR)
    c.new_path(); c.move_to(-400,1500); c.line_to(-400,1500)
    c.move_to(-60,1560); c.line_to(-60,900); c.curve_to(-60,420,150,230,330,230); c.curve_to(520,230,640,470,640,900); c.line_to(640,1560); c.close_path(); c.fill(); c.restore()
    # outline arch
    c.new_path(); c.move_to(-60,1560); c.line_to(-60,900); c.curve_to(-60,420,150,230,330,230); c.curve_to(520,230,640,470,640,900); c.line_to(640,1560)
    c.set_line_width(14); c.set_source_rgba(*hexc(OUT)); c.stroke()
    # stalactites at top of arch
    for x,h in [(90,150),(180,95),(260,190),(410,120),(500,170),(570,90)]:
        poly(c,[(x-34,230),(x+34,235),(x+6,235+h)],hexc("#16303c"),6)
    # warm rim light on arch inner edge
    c.new_path(); c.move_to(640,1500); c.line_to(640,900); c.curve_to(640,470,520,230,330,230)
    c.set_line_width(10); c.set_source_rgba(*hexc("#f0903a",.55)); c.stroke()
    # floor
    poly(c,[(-400,1490),(1480,1490),(1480,2200),(-400,2200)],hexc("#1a2430"),0)
    g=cairo.LinearGradient(0,1490,0,2000); g.add_color_stop_rgba(0,*hexc("#3a2a30",.9)); g.add_color_stop_rgba(1,*hexc("#0c1218",1))
    c.rectangle(-400,1490,1880,900); c.set_source(g); c.fill()
    c.new_path(); c.move_to(-400,1490); c.line_to(1480,1490); c.set_line_width(8); c.set_source_rgba(*hexc(OUT)); c.stroke()
    for _ in range(26):
        x=r.uniform(-300,1400); y=r.uniform(1520,1950); poly(c,[(x,y),(x+r.uniform(40,120),y-6),(x+r.uniform(50,130),y+14),(x+10,y+22)],hexc("#2a3846"),4)
    return s
def bake_fore():  # foreground dark rocks at edges + grass base (grass blades live)
    s,c=newlayer()
    poly(c,[(-400,1250),(-120,1180),(60,1330),(130,1700),(-400,1900)],hexc("#0c1820"),10)
    poly(c,[(1480,1000),(1230,1120),(1130,1480),(1060,1820),(1480,1900)],hexc("#0c1820"),10)
    poly(c,[(-400,1860),(300,1760),(900,1830),(1480,1740),(1480,2200),(-400,2200)],hexc("#091218"),10)
    return s
def bake_vig():
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(s)
    rg=cairo.RadialGradient(540,900,350,540,960,1250); rg.add_color_stop_rgba(0,0,0,0,0); rg.add_color_stop_rgba(1,0.02,0.02,0.05,.72)
    c.set_source(rg); c.paint(); return s
LAYERS=None

# ---------- Apollo shadow on the wall ----------
def apollo_shadow(c,t):
    a=seg(t,6.4,8.0); 
    if a<=0: return
    grow=lerp(0.55,1.0,seg(t,6.6,9.6))   # shadow lengthens slowly
    sway=math.sin(t*1.3)*4
    c.save(); c.translate(690,1495); c.scale(1,grow)   # base on floor line, stretch upward
    def body(cc):
        cc.new_path(); cc.move_to(-70,0); cc.curve_to(-60,-300,-80,-700,-40,-900); cc.line_to(-34,-960+sway)
        cc.curve_to(-55,-1000,-45,-1090,0,-1095); cc.curve_to(48,-1090,55,-1000,34,-960); cc.line_to(40,-900)
        cc.curve_to(90,-820,140,-780,215,-860+sway)       # raised arm holding lyre
        cc.line_to(235,-1000); cc.line_to(262,-1000); cc.line_to(262,-840); cc.line_to(215,-800)
        cc.curve_to(150,-700,90,-600,80,-300); cc.curve_to(95,-120,100,-40,120,0); cc.close_path()
    body(c); c.set_source_rgba(0.02,0.03,0.06,.95*a); c.fill()
    # laurel / sun crown spikes
    for k in range(7):
        ang=-math.pi/2+(k-3)*0.32; c.new_path(); c.move_to(0+75*math.cos(ang),-1030+75*math.sin(ang)); c.line_to(0+135*math.cos(ang),-1030+135*math.sin(ang))
        c.set_line_width(9); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(0.02,0.03,0.06,.95*a); c.stroke()
    c.restore()
    # golden light bloom from the right (source of the shadow)
    rg=cairo.RadialGradient(1250,700,20,1250,700,900); rg.add_color_stop_rgba(0,*hexc("#ffcf6a",.55*a)); rg.add_color_stop_rgba(1,*hexc("#f0903a",0))
    c.set_source(rg); c.rectangle(-400,-300,1880,2500); c.fill()

# ---------- Marsyas ----------
def marsyas(c,t):
    # timeline params -------------------------------------------------
    lift=seg(t,3.05,4.35)                      # flute up to mouth
    ant=-math.sin(math.pi*seg(t,2.75,3.1))*0   # (kept zero; anticipation handled below)
    dip=math.sin(math.pi*seg(t,2.7,3.25))      # small inhale-dip before raise
    lower=seg(t,5.5,6.9)                       # flute down again, slower, shaky
    up=lift*(1-lower)
    shake=seg(t,5.6,6.4)*(1-seg(t,8.5,10))*math.sin(t*38)*2.2
    fear=seg(t,5.2,6.2)                        # confident -> frightened
    conf=seg(t,2.6,3.6)*(1-fear)
    breath=math.sin(t*2.3)*0.5+0.5
    sway=math.sin(t*1.1)*5
    lean=lerp(0,-14,seg(t,5.6,6.8))+dip*-4    # recoil backwards
    bob=breath*5+ (1-up)*0+dip*6
    wind=math.sin(t*2.0)+0.5*math.sin(t*4.1+1)
    c.save(); c.translate(540+sway*0.4,0)
    ground=1490
    # ground shadow
    c.save(); c.translate(0,ground); c.scale(1,.16); c.arc(0,0,260,0,6.3); c.restore(); 
    c.new_path(); c.save(); c.translate(0,ground+8); c.scale(1,.14); c.arc(0,0,250,0,6.3); c.restore(); c.set_source_rgba(0,0,0,.4); c.fill()
    # --- legs (goat) ---
    def leg(side):
        hip=(side*50,1150-bob*0.4); knee=(side*88+lean*0.2,1300); ank=(side*58+lean*0.4,1405); hoof=(side*66+lean*0.5,ground-8)
        cel(c,capsule(0.8,hip,knee,42),FUR,0.62,9,(14,0))
        cel(c,capsule(0.7,knee,ank,26),FUR,0.62,9,(10,0))
        def hf(cc):
            cc.move_to(ank[0]-22,ank[1]); cc.line_to(ank[0]+22,ank[1]); cc.line_to(hoof[0]+30,hoof[1]+18); cc.line_to(hoof[0]-30,hoof[1]+18); cc.close_path()
        cel(c,hf,hexc("#1c1210"),0.8,8,(6,0))
    leg(-1); leg(1)
    # tail tuft
    # --- loincloth (sways with wind) ---
    def cloth(cc):
        sw=wind*10
        cc.move_to(-92,1110); cc.line_to(92,1110); cc.curve_to(110+sw*.4,1190,120+sw,1250,100+sw*1.4,1300)
        for i in range(5):
            x=100+sw*1.4-(i+1)*40; cc.line_to(x+20,1300+ (14 if i%2 else -2)+sw*.4)
        cc.curve_to(-120+sw,1250,-105,1180,-92,1110); cc.close_path()
    cel(c,cloth,CLOTH,0.6,9,(18,0))
    # sash
    cel(c,capsule(1,(-96,1118),(96,1118),14),hexc("#e0a63c"),0.7,7,(0,6))
    # --- torso ---
    top=960-bob*0.6
    def torso(cc):
        cc.move_to(-92,top); cc.curve_to(-70,top-18,70,top-18,92,top); cc.curve_to(100,1030,82,1090,76,1125); cc.line_to(-76,1125); cc.curve_to(-82,1090,-100,1030,-92,top); cc.close_path()
    c.save(); c.translate(lean*0.5,0); cel(c,torso,SKIN,0.68,9,(22,0))
    # chest lines
    c.new_path(); c.move_to(0,top+18); c.line_to(0,top+120); c.set_line_width(5); c.set_source_rgba(*hexc(OUT,.5)); c.stroke()
    for sdx in (-1,1):
        c.new_path(); c.arc(sdx*38,top+62,28,0.2,2.9) if sdx<0 else c.arc(sdx*38,top+62,28,0.2,2.9); c.set_line_width(5); c.set_source_rgba(*hexc(OUT,.45)); c.stroke()
    c.restore()
    # --- flute apex target ---
    ax=lerp(0,0,up); 
    apex=(lerp(4,0,up)+lean*0.5+shake, lerp(1085,845-4*breath,up)+dip*8-bob*0.5+shake*0.6)
    # aulos tubes
    L=235; ang=0.34
    tubes=[(apex,(apex[0]-L*math.sin(ang),apex[1]+L*math.cos(ang))),(apex,(apex[0]+L*math.sin(ang),apex[1]+L*math.cos(ang)))]
    handpts=[(apex[0]-0.62*L*math.sin(ang),apex[1]+0.62*L*math.cos(ang)),(apex[0]+0.42*L*math.sin(ang),apex[1]+0.42*L*math.cos(ang))]
    # shoulders
    shs=[(-90+lean*0.5,top+22),(90+lean*0.5,top+22)]
    # arms: back arm (left of screen) drawn first
    def arm(sh,tg,bend):
        el,h=ik(sh,tg,150,150,bend)
        cel(c,capsule(0.82,sh,el,30),SKIN,0.66,9,(10,8)); cel(c,capsule(0.75,el,h,24),SKIN,0.66,9,(8,6)); return h
    # head position early to know neck
    hx=lean*0.9+ math.sin(t*1.3)*2; hy=790-bob*0.8+ dip*5
    tilt=lerp(0,0.02,breath)+lerp(0,-0.1,fear)*seg(t,5.6,7)+lean*0.002
    # neck
    cel(c,capsule(1,(lean*0.6,top-30),(hx*0.9,hy+70),34),SKIN_D,0.8,9,(10,0))
    # tube behind-left drawn after arms for overlap clarity
    h0=arm(shs[0],handpts[0],1)   # left arm elbow outward
    # draw tubes
    for i,(a,b) in enumerate(tubes):
        cel(c,capsule(1,a,b,13),WOOD,0.65,7,(5,0))
        for f in (0.35,0.6,0.85):  # finger holes
            p=(lerp(a[0],b[0],f),lerp(a[1],b[1],f)); c.new_path(); c.arc(p[0],p[1],3.5,0,6.3); c.set_source_rgba(*hexc(OUT)); c.fill()
        c.new_path(); c.arc(b[0],b[1],17,0,6.3); c.set_source_rgba(*hexc("#8a5a2a")); c.fill(); c.set_source_rgba(*hexc(OUT)); c.set_line_width(6); c.arc(b[0],b[1],17,0,6.3); c.stroke()
    arm(shs[1],handpts[1],-1)
    for hp in handpts:  # fists
        cel(c,lambda cc,hp=hp: cc.arc(hp[0],hp[1],23,0,6.3),SKIN,0.66,8,(6,5))
    # --- head ---
    c.save(); c.translate(hx,hy); c.rotate(tilt)
    # hair back mass
    def hairback(cc):
        s1=wind*7; cc.move_to(-100,-20); cc.curve_to(-150+s1,-110,-90,-190,0,-185); cc.curve_to(90,-190,150+s1,-110,100,-20); cc.curve_to(120+s1*1.3,40,130+s1*1.8,80,100+s1*2,110); cc.curve_to(60,40,-60,40,-100+s1*2,110); cc.curve_to(-130+s1*1.8,80,-120+s1*1.3,40,-100,-20); cc.close_path()
    cel(c,hairback,HAIR,0.7,9,(14,0))
    # horns
    for sd in (-1,1):
        def horn(cc,sd=sd):
            cc.move_to(sd*38,-150); cc.curve_to(sd*62,-205,sd*98,-225,sd*112,-262); cc.curve_to(sd*86,-250,sd*50,-228,sd*20,-170); cc.close_path()
        cel(c,horn,hexc("#d8c9a0"),0.7,7,(6,6))
    # ears (pointed, flick)
    fl=math.sin(t*3.1)*0.05+fear*0.14
    for sd in (-1,1):
        def ear(cc,sd=sd):
            cc.move_to(sd*84,-26); cc.curve_to(sd*130,-45,sd*170,-85-fl*200,sd*210,-100-fl*300); cc.curve_to(sd*180,-30,sd*140,20,sd*92,48); cc.close_path()
        cel(c,ear,SKIN,0.68,8,(8,8))
    # face
    def face(cc):
        cc.move_to(-84,-70); cc.curve_to(-96,-5,-80,70,-44,105); cc.curve_to(-20,130,20,130,44,105); cc.curve_to(80,70,96,-5,84,-70); cc.curve_to(60,-125,-60,-125,-84,-70); cc.close_path()
    cel(c,face,SKIN,0.7,9,(16,6))
    # beard
    def beard(cc):
        s1=wind*3; cc.move_to(-76,40); cc.curve_to(-70,100,-40,160+s1,0,185); cc.curve_to(40,160+s1,70,100,76,40); cc.curve_to(46,66,20,72,0,66); cc.curve_to(-20,72,-46,66,-76,40); cc.close_path()
    cel(c,beard,HAIR,0.7,8,(10,8))
    # hair fringe + curls
    def fringe(cc):
        cc.move_to(-90,-60); cc.curve_to(-70,-150,70,-150,90,-60); cc.curve_to(60,-100,30,-84,0,-96); cc.curve_to(-30,-84,-60,-100,-90,-60); cc.close_path()
    cel(c,fringe,HAIR,0.7,8,(8,6))
    for k,(cx,cy) in enumerate([(-110,-110),(-60,-170),(0,-185),(60,-170),(110,-110)]):
        o=math.sin(t*2.2+k*1.3)*5+wind*4
        c.new_path(); c.arc(cx+o*0.6,cy+o*0.3,30,0,6.3); c.set_source_rgba(*HAIR); c.fill_preserve(); c.set_line_width(8); c.set_source_rgba(*hexc(OUT)); c.stroke()
    # eyes: params blend confident -> afraid
    ey=-22; 
    blink=1-(0.9*max(0,1-abs((t%3.4)-1.7)*14) if True else 0)
    open_=lerp(lerp(0.55,0.62,conf),1.25,fear)*blink
    for sd in (-1,1):
        ex=sd*36
        rx=17; ry=15*open_
        c.new_path(); c.save(); c.translate(ex,ey); c.scale(1,ry/rx); c.arc(0,0,rx+fear*3,0,6.3); c.restore(); c.set_source_rgba(.97,.94,.88,1); c.fill_preserve(); c.set_line_width(6); c.set_source_rgba(*hexc(OUT)); c.stroke()
        # pupil: confident looks ahead/up-right, fear small + darting to the right (toward the shadow)
        px=lerp(0,sd*0+5,seg(t,6.0,7.0))+math.sin(t*20)*fear*0.8; py=0
        pr=lerp(8,5.2,fear)
        c.new_path(); c.save(); c.translate(ex+px,ey+py); c.scale(1,min(1,ry/rx*1.05)); c.arc(0,0,pr,0,6.3); c.restore(); c.set_source_rgba(*hexc("#1a0c06")); c.fill()
        c.new_path(); c.arc(ex+px+2,ey-3,2,0,6.3); c.set_source_rgba(1,1,1,.9); c.fill()
        # brows: confident = raised & arched/relaxed; afraid = inner ends up, knit
        inner_y=lerp(-50,-56-fear*0,1)+ (-12*fear) + 4*conf
        outer_y=lerp(-56,-66,conf)+ 8*fear
        c.new_path(); c.move_to(sd*14,inner_y-2*(1-fear)+0); c.curve_to(sd*30,lerp(inner_y,outer_y,.5)-5,sd*50,outer_y-3,sd*62,outer_y+lerp(2,10,fear))
        c.set_line_width(11); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(*hexc(OUT)); c.stroke()
    # nose
    c.new_path(); c.move_to(0,-6); c.curve_to(10,18,10,30,-2,34); c.set_line_width(6); c.set_source_rgba(*hexc(OUT,.7)); c.stroke()
    # mouth: pursed when playing, smirk when confident, open when afraid
    mo=seg(t,4.3,4.5)*(1-seg(t,5.5,6.0))  # blowing: small round
    my=62
    c.new_path()
    if fear>0.02 and t>5.4:
        w=lerp(22,17,fear); hh=lerp(2,15,fear)
        c.save(); c.translate(0,my+4); c.scale(1,hh/w); c.arc(0,0,w,0,6.3); c.restore(); c.set_source_rgba(*hexc("#3a0e10")); c.fill_preserve(); c.set_line_width(6); c.set_source_rgba(*hexc(OUT)); c.stroke()
    elif up>0.6 and t<5.6:
        c.arc(0,my,9,0,6.3); c.set_source_rgba(*hexc("#3a0e10")); c.fill_preserve(); c.set_line_width(6); c.set_source_rgba(*hexc(OUT)); c.stroke()
    else:
        c.move_to(-28,my); c.curve_to(-10,my+8+10*conf,14,my+4+8*conf,34,my-6-10*conf); c.set_line_width(7); c.set_source_rgba(*hexc(OUT)); c.stroke()
    # sweat drop when afraid
    if fear>0.3:
        sd_y=-70+ (t-5.8)*34*(0 if False else 1) %110
        c.new_path(); c.save(); c.translate(100,-60+((t-5.6)*40)%90); c.move_to(0,-14); c.curve_to(10,2,9,12,0,12); c.curve_to(-9,12,-10,2,0,-14); c.restore()
        c.set_source_rgba(*hexc("#bfe3f0",.85*fear)); c.fill()
    c.restore()
    c.restore()

# ---------- foreground live grass & leaves ----------
def grass(c,t,seedoff=0):
    r=random.Random(21+seedoff)
    for i in range(46):
        x=r.uniform(-250,1330); y=r.uniform(1780,1900); h=r.uniform(90,230); ph=r.uniform(0,6)
        sw=math.sin(t*1.7+ph+x/200)*14+math.sin(t*3.3+ph)*4
        c.new_path(); c.move_to(x-10,y+40); c.curve_to(x-6,y-h*.5,x+sw*.5,y-h*.8,x+sw,y-h); c.curve_to(x+sw*.5+10,y-h*.8,x+8,y-h*.4,x+10,y+40); c.close_path()
        c.set_source_rgba(*hexc(r.choice(["#13262a","#0f1f24","#1a3330"]))); c.fill_preserve(); c.set_line_width(4); c.set_source_rgba(*hexc(OUT)); c.stroke()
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
    z,fx,fy=camera(t)
    ctx.set_source_rgb(0,0,0); ctx.paint()
    draw_layer(ctx,L['far'],t,0.18,0.25)
    draw_layer(ctx,L['mid'],t,0.40,0.45)
    # cave layer (with shadow baked in live over it): need same transform
    draw_layer(ctx,L['cave'],t,0.7,0.8)
    ctx.save(); ctx.translate(540,960); zl=1+(z-1)*0.8; ctx.scale(zl,zl); ctx.translate(-(540+(fx-540)*0.7),-(960+(fy-960)*0.7*0.6)); apollo_shadow(ctx,t); ctx.restore()
    # character layer at 1:1 camera
    ctx.save(); ctx.translate(540,960); ctx.scale(z,z); ctx.translate(-fx,-fy)
    marsyas(ctx,t)
    # gold rim from the right on the character in last seconds
    ctx.restore()
    ctx.save(); ctx.translate(540,960); ctx.scale(z*1.18,z*1.18); ctx.translate(-(540+(fx-540)*1.3),-(960+(fy-960)*1.3))
    ctx.set_source_surface(L['fore'],OX,OY); ctx.paint(); grass(ctx,t); grass(ctx,t*1.12+3,1); ctx.restore()
    leaves(ctx,t); dust(ctx,t)
    # warm light wash from the right, strengthens when Apollo arrives
    a=seg(t,6.8,9.0)
    rg=cairo.LinearGradient(1080,300,300,300); rg.add_color_stop_rgba(0,*hexc("#ffb84a",0.10+0.22*a)); rg.add_color_stop_rgba(1,*hexc("#ffb84a",0))
    ctx.set_source(rg); ctx.paint()
    ctx.set_source_surface(L['vig'],0,0); ctx.paint()
    # fade from/to dark
    f=1-seg(t,0,0.4); 
    if f>0: ctx.set_source_rgba(0.02,0.03,0.05,f); ctx.paint()

def main():
    out=sys.argv[1]
    L={'far':bake_far(),'mid':bake_mid(),'cave':bake_cave(),'fore':bake_fore(),'vig':bake_vig()}
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); ctx=cairo.Context(s); ctx.set_antialias(cairo.ANTIALIAS_BEST)
    p=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","bgra","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
        "-c:v","libx264","-preset","medium","-crf","24","-pix_fmt","yuv420p","-movflags","+faststart",out],stdin=subprocess.PIPE)
    for i in range(FPS*DUR):
        ctx.save(); frame(i/FPS,ctx,L); ctx.restore(); s.flush(); p.stdin.write(bytes(s.get_data()))
    p.stdin.close(); p.wait()
main()
