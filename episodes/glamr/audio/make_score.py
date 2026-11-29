#!/usr/bin/env python3
"""glamr score v3: Nordic dark ambient (bowed cello/bass, male 'ooh' choir, D minor) -> music.wav ; scene SFX -> sfx.wav ; sfx_cues.json. Narration/timing untouched."""
import json, os, wave
import numpy as np
from scipy.signal import lfilter, butter, sosfilt
H = os.path.dirname(os.path.abspath(__file__)); SR = 44100; rng = np.random.default_rng(11)
S = json.load(open(f"{H}/sections.json")); TOTAL = S["duration"] + 1.5; N = int(TOTAL*SR)+SR*4
def T(n): return np.arange(int(n*SR))/SR
def lp(x, fc, o=2):
    a = np.exp(-2*np.pi*fc/SR)
    for _ in range(o): x = lfilter([1-a], [1, -a], x)
    return x
def hp(x, fc): return x - lp(x, fc, 1)
def bp(x, f, q=4): 
    sos = butter(2, [f*(1-1/(2*q)), f*(1+1/(2*q))], 'band', fs=SR, output='sos'); return sosfilt(sos, x)
def noise(d): return rng.standard_normal(int(d*SR))
def env(d, a=0.01, r=0.1):
    t = T(d); return np.minimum(t/max(a,1e-3), 1)*np.minimum((d-t)/max(r,1e-3), 1)
def expd(d, tau): return np.exp(-T(d)/tau)
class Bus:
    def __init__(s): s.L = np.zeros(N); s.R = np.zeros(N)
    def put(s, x, t, g=1.0, pan=0.0):
        i = int(t*SR)
        if i < 0 or i >= N: return
        x = x[:N-i]; gl = g*np.sqrt((1-pan)/2)*1.414; gr = g*np.sqrt((1+pan)/2)*1.414
        s.L[i:i+len(x)] += x*gl; s.R[i:i+len(x)] += x*gr
    def mul(s, a, b, m): 
        s.L[int(a*SR):int(b*SR)] *= m; s.R[int(a*SR):int(b*SR)] *= m
M, X = Bus(), Bus(); ta = np.arange(N)/SR
cues = []
def cue(name, t, d=0.0, **kw): cues.append(dict(t=round(t, 2), dur=round(d, 2), cue=name, **kw))
# key times (match make_music.py / script)
t_rise=17.2; t_door=35.2; t_grab=36.4; t_out=40.0; t_cloud=41.4; t_hold=42.88; t_turn=44.82; t_drain=45.2; t_curse=48.4; t_sword=52.8; t_pyre=55.0; t_calm=57.2; t_dim=60.4; t_cut=62.07; t_wh=62.85
# ================= MUSIC =================
def midi(n): return 440*2**((n-69)/12)
def cello(f, d, vib=5.2, bright=1.0):
    t = T(d); fv = f*(1+0.004*np.sin(2*np.pi*vib*t)*np.minimum(t/0.8, 1))
    ph = 2*np.pi*np.cumsum(fv)/SR; x = sum(np.sin(k*ph)/k**1.1 for k in range(1, 14))
    x = x + 0.02*lp(noise(d), 2500, 1)
    x = lp(x, 500+900*bright, 2)
    return x*env(d, 0.5, 0.9)*0.55
def ooh(f, d, vox=4):
    t = T(d); x = np.zeros(len(t))
    for v in range(vox):
        det = (v-(vox-1)/2)*0.004; vr = 4.6+0.4*v; fv = f*(1+det)*(1+0.006*np.sin(2*np.pi*vr*t+v)*np.minimum(t/1.5, 1))
        ph = 2*np.pi*np.cumsum(fv)/SR; x += sum(np.sin(k*ph+v)/k**1.4 for k in range(1, 22) if k*f < 3500)
    n = x; y = 1.0*bp(n, 300, 3)+0.5*bp(n, 750, 4)+0.08*bp(n, 2300, 5)    # 'ooh' formants
    y += 0.25*lp(n, 250, 1)
    return y*env(d, 1.6, 2.2)/vox*1.3
# chord progression (root midi, minor) D2 Bb Gm A ; per 8 s ; intensities
prog = [(38, 0), (34, 0), (31, 0), (33, 1)]   # D, Bb, G, A(major dominant colour)
def inten(t): return float(np.interp(t, [0, 5, 17, 30, 35.2, 42, 42.88, 44.82, 47, 52.8, 56, 57.2, 60.4, 62.07],
                                     [.35, .25, .5, .6, .8, .7, 0.0, 1.0, .85, .95, .5, .3, .25, .0]))
# bowed bass / cello line + choir pad, chord every 6.4 s
cstep = 6.4; k = 0; t0 = 0.0
while t0 < t_cut:
    root, maj = prog[k % 4]; d = cstep+2.0; I = inten(t0+cstep/2)
    if abs(t0 - 41.6) < 3.3: pass
    if t0 > 38.4 and t0 < t_hold-0.1: d = t_hold - t0 + 0.3   # hold chord into the silence
    M.put(cello(midi(root), d, bright=0.4+I), t0, 0.55*(0.4+0.8*I), -0.15)
    if I > 0.45: M.put(cello(midi(root+12), d, bright=I), t0+0.2, 0.30*I, 0.2)
    third = root+12+(4 if maj else 3)
    if t0 > 4: 
        for n_, g_, p_ in ((root+12, .5, -0.3), (third, .45, 0.0), (root+19, .4, 0.3)):
            M.put(ooh(midi(n_), d, 4), t0, 0.5*g_*(0.35+I), p_)
    if I > 0.8: M.put(ooh(midi(root+24), d, 3), t0, 0.28*I, 0.1)
    t0 += cstep; k += 1
# melody: slow lonely cello phrase (D aeolian), enters 11 s, thickens
mel = [(11.2, 62, 3.2), (14.4, 60, 2.4), (16.8, 58, 3.6), (22.4, 62, 2.4), (24.8, 65, 3.2), (28.0, 64, 2.4), (30.4, 62, 3.6), (34.0, 60, 2.6),
       (46.0, 69, 3.0), (49.0, 67, 3.0), (52.0, 65, 2.8), (54.8, 62, 3.4), (58.0, 62, 2.8), (60.4, 57, 1.9)]
for tt, n_, d in mel: M.put(cello(midi(n_), d, vib=5.6, bright=0.9), tt, 0.4, 0.25)
# drone + wind bed (keep original character, quieter)
fm = 36.7+0.5*np.sin(2*np.pi*0.04*ta); drone = np.sin(2*np.pi*np.cumsum(fm)/SR)*0.5+0.25*np.sin(2*np.pi*np.cumsum(fm*2.003)/SR)
dl = np.interp(ta, [0, 5, 35, t_hold-0.4, t_hold, t_turn, 48, t_calm, t_dim, t_cut, t_cut+0.02, TOTAL], [.55, .4, .7, .8, 0, .9, .7, .3, .3, .4, 0, 0])
M.L += drone*dl*0.4; M.R += drone*dl*0.4
# slow heartbeat bed (soft), none during held breath
def boom(d=1.4, f0=80, f1=32, kk=6, dec=0.4):
    t = T(d); f = f1+(f0-f1)*np.exp(-t*kk); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/dec)*(1-np.exp(-t/0.004))
def heart():
    a = boom(.35, 70, 38, 14, .09); b = boom(.35, 62, 34, 14, .08); x = np.zeros(int(.7*SR)); x[:len(a)] += a; j = int(.22*SR); x[j:j+len(b)] += b*.7; return x
t = 5.0
while t < t_cut-0.3:
    if t_cloud <= t < t_turn-0.2: t += 0.4; continue
    bpm = float(np.interp(t, [5, 25, 40, 48, 57.2], [52, 58, 78, 64, 52])); g = float(np.interp(t, [5, 25, 40, 48], [.25, .4, .6, .45]))
    M.put(heart(), t, g); t += 60/bpm
# stingers (music side): hook, turn, reveal sub
def impact(d=2.6):
    tt = T(d); x = boom(d, 85, 26, 6, .6)+.5*lp(noise(d), 1400, 2)*np.exp(-tt/.35)+.25*np.sin(2*np.pi*np.cumsum(220*np.exp(-tt*1.5)+110)/SR)*np.exp(-tt/.5)
    return np.tanh(x*1.5)*.8
def whoosh(d=.9, f0=300, f1=4000, peak=.5, rev=False):
    tt = T(d); n = noise(d); out = np.zeros(len(tt)); seg = 6
    for i in range(seg):
        a, b = int(i*len(tt)/seg), int((i+1)*len(tt)/seg); fc = f0*(f1/f0)**((i+.5)/seg); out[a:b] = (lp(n, fc*1.4, 2)-lp(n, fc*.5, 2))[a:b]*(1+i*.15)
    out = out*np.exp(-((tt/d-peak)**2)/(2*.18**2))*6; return out[::-1] if rev else out
def glass(f, d):
    tt = T(d); x = sum(np.sin(2*np.pi*f*(1+dt)*tt) for dt in (-.006, 0, .007))*.15
    return x*np.minimum(tt/(d*.4), 1)*np.minimum((d-tt)/(d*.4), 1)
M.put(impact(3.0), 0, .8); M.put(whoosh(1.2, 400, 5000, .8), 0, .5)
M.put(whoosh(1.2, 300, 6000, .9, rev=True), t_turn-1.0, .6); M.put(impact(3.8), t_turn, .95); M.put(glass(1175, 3), t_turn, .45)
for j in range(3):  # peak choir swell at turn
    M.put(ooh(midi(50+[0, 7, 12][j]), 5.0, 6), t_turn-0.3, 0.7, [-.3, 0, .3][j])
M.put(cello(midi(38), 5.0, bright=1.4), t_turn, 0.9)
# warm coda (D major-ish, 57.2 - 62.07)
for n_, g_ in ((50, .6), (54, .5), (57, .5)): M.put(ooh(midi(n_), 5.0, 4), t_calm-0.5, 0.5*g_, 0)
# whisper reveal sub (before cut it is dry)
tt = T(.5); sub = np.sin(2*np.pi*np.cumsum(55*np.exp(-tt/.12)+40)/SR)*np.exp(-tt/.18)
# hard cut: music dead at t_cut, nothing until after whisper ends
for B in (M,):
    m = (ta < t_cut).astype(float); m = lp(m, 900, 1) if False else m
    fade = np.clip((t_cut-ta)/0.04, 0, 1)*(ta < t_cut); B.L *= fade; B.R *= fade
# silence at t_hold ("gio tat" hold): dip music
dip = np.interp(ta, [t_cloud, t_cloud+.5, t_hold-.05, t_hold, t_turn-1.2, t_turn-.1], [1, .12, .12, .3, .3, 1]); M.L *= dip; M.R *= dip
# ================= SFX =================
def wind_bed(d, depth=1.0, hi=1.0):
    n = noise(d); tt = T(d)
    return ((lp(n, 1000, 2)-lp(n, 150, 2))*(0.5+0.5*np.sin(2*np.pi*.15*tt+1))**1.3*7 + hp(lp(n, 4000, 1), 1500)*.8*hi*(.5+.5*np.sin(2*np.pi*.33*tt)))*depth
def howl(d, f=520):
    tt = T(d); fm_ = f*(1+.25*np.sin(2*np.pi*.35*tt)+.08*np.sin(2*np.pi*1.3*tt)); x = np.sin(2*np.pi*np.cumsum(fm_)/SR)*.4+lp(noise(d), 1800, 1)*.15*np.sin(2*np.pi*np.cumsum(fm_)/SR)
    return bp(noise(d), f, 14)*3 *np.sin(np.pi*tt/d)**2 + x*.2*np.sin(np.pi*tt/d)**2
def step(g=1.0):   # snow crunch
    d = .28; tt = T(d); n = noise(d); return (hp(lp(n, 3500, 1), 800)*np.exp(-tt/.07)*(1+.5*np.sin(tt*180))+lp(n, 200, 2)*np.exp(-tt/.05)*3)*g*.5
def crack(d=.5, g=1.0):   # wood/stone crack
    tt = T(d); n = noise(d); return (hp(n, 600)*np.exp(-tt/.012)*1.5+bp(n, 180, 2)*np.exp(-tt/.08)*2+boom(d, 120, 50, 20, .06)*.8)*g
def thud(f=70, d=.45, g=1.0): return boom(d, f*1.6, f*.5, 16, .10)*g
def creak(d=1.4, f0=300, f1=520, g=1.0):
    tt = T(d); f = f0+(f1-f0)*np.sin(np.pi*tt/d*.9)+25*np.sin(2*np.pi*13*tt); ph = np.cumsum(f)*2*np.pi/SR
    x = sum(np.sin(k*ph)/k for k in range(1, 8))*(.6+.4*np.sin(2*np.pi*31*tt)); x = bp(x, 900, 1.2)*3+x*.3
    return x*env(d, .1, .3)*g*.35
def dust(d=1.5, g=1.0): tt = T(d); return hp(lp(noise(d), 4500, 1), 1500)*np.exp(-tt/(d/3))*.5*g*np.minimum(tt/.05, 1)
def rustle(d, g=1.0): tt = T(d); n = noise(d); return hp(lp(n, 3500, 1), 500)*(.3+.7*np.abs(lp(noise(d), 12, 1))*12).clip(0, 1.5)*env(d, .02, .05)*g*.4
def bellow(d=1.2, f=95, g=1.0):
    tt = T(d); fm_ = f*(1+.35*np.exp(-tt/.5))*(1+.03*np.sin(2*np.pi*7*tt)); ph = np.cumsum(fm_)*2*np.pi/SR
    x = sum(np.sin(k*ph)/k for k in range(1, 20)); y = bp(x, 450, 2.5)+.6*bp(x, 900, 3)+.3*x*.2
    return y*env(d, .08, .5)*g*.6
def caw(g=1.0, f=900):
    d = .45; tt = T(d); fm_ = f*(1-.35*tt/d)*(1+.05*np.sin(2*np.pi*60*tt)); ph = np.cumsum(fm_)*2*np.pi/SR
    x = sum(np.sin(k*ph)/k**.8 for k in range(1, 12)); return (bp(x, 1400, 2)+.3*lp(noise(d), 3000, 1)*.2)*env(d, .03, .25)*g*.35
def ember(d, density, g=1.0):
    x = np.zeros(int(d*SR))
    for _ in range(int(d*density)):
        i = rng.integers(0, len(x)-3000); l = rng.integers(60, 700); tt = np.arange(l)/SR; x[i:i+l] += hp(rng.standard_normal(l), 2000)*np.exp(-tt/rng.uniform(.002, .01))*rng.uniform(.2, 1)
    return x*g*.7 + lp(noise(d), 250, 2)*.04*g*np.minimum(1, np.arange(len(x))/(.3*SR))
def fire_roar(d, g=1.0):
    tt = T(d); n = noise(d); return (lp(n, 900, 2)*(.6+.4*np.abs(lp(noise(d), 6, 1))*10).clip(0, 1.4)*3)*np.minimum(tt/.6, 1)*np.minimum((d-tt)/(d*.5), 1)*g
def sword_draw(g=1.0):
    d = .7; tt = T(d); n = noise(d); sc = bp(n, 4200, 6)*(.3+tt/d)*np.minimum(tt/.05, 1)*np.exp(-((tt-.45)/.25)**2)
    ring = sum(np.sin(2*np.pi*f*tt)*np.exp(-tt/.5)*a for f, a in ((2800, .5), (4100, .3), (6300, .2)))
    ring = np.where(tt > .42, ring, 0); return (sc*3+ring*.5)*g
def A(*xs):
    n=max(len(x) for x in xs); o=np.zeros(n)
    for x in xs: o[:len(x)]+=x
    return o
def sx(x, t, name, g=1.0, pan=0.0, d=None):
    X.put(x, t, g, pan); cue(name, t, len(x)/SR if d is None else d)
# --- hook / setup
sx(wind_bed(6.0, 1.0)*env(6, .3, 2.0), 0.0, "blizzard_hiss_open", .55)
sx(howl(3.8, 480), 0.4, "wind_howl", .5, -.4)
sx(caw(1.0, 950), 5.3, "raven_caw", .6, .5); sx(caw(.8, 820), 6.2, "raven_caw2", .45, -.5)
sx(wind_bed(30, 1.0)*env(30, 2, 3)*(.5+.5*np.sin(np.pi*ta[:int(30*SR)]/30))*0.6, 5.2, "blizzard_bed_story", .4)
sx(howl(3.5, 400), 12.5, "wind_howl_low", .4, .4)
sx(thud(60, .8, 1)*.5, 15.2, "eye_snap_thud", .6)
# --- rise from the cairn: stone crack + falling earth
sx(A(crack(.8), bp(noise(1.2), 220, 1.5)*expd(1.2, .4)*2), t_rise-0.15, "cairn_stone_crack", .8)
for j, tt in enumerate((17.5, 17.85, 18.2, 18.7, 19.1)): sx(A(dust(.7)*1.3, thud(90, .2)*.3), tt, "earth_fall_%d" % j, .45, rng.uniform(-.5, .5))
# --- heels on turf roof + beams
for j in range(4):
    tt = 19.6+j*.5; sx(A(thud(75, .5)*1.2, crack(.4)*.25), tt, "heel_on_roof_%d" % j, .7, .0); X.put(creak(.7, 260, 400), tt+.05, .5)
sx(creak(2.0, 220, 340), 20.0, "roof_beam_creak", .5, .2); sx(dust(2.0), 20.5, "dust_fall", .5, -.2)
# --- cattle / staff
for tt, f in ((24.95, 92), (25.55, 105)): sx(bellow(1.0, f), tt, "cattle_bellow_panic", .7, rng.uniform(-.4, .4))
sx(thud(60, .5), 26.2, "neck_dull_thud", .4)
sx(crack(.35), 28.0, "staff_snap", .8, -.2); sx(thud(80, .25, .6), 28.3, "staff_roll", .4)
# --- Grettir waits: footsteps, embers, door
for j, tt in enumerate((31.0, 31.6, 32.2, 32.8)): sx(step(1.0), tt, "footstep_snow", .55, (-.3, .3)[j % 2])
sx(ember(5.0, 14, .6)*env(5, .3, 1.0), 31.0, "coal_crackle_hut", .5, 0)
sx(creak(2.2, 180, 360), t_door-0.5, "door_creak_open", .8, .0)
sx(wind_bed(1.2)*env(1.2, .15, .5), t_door-0.2, "door_wind_gust", .6)
# --- struggle 36.4 - 39.3
sx(A(rustle(.5, 1.5), thud(70, .3)), t_grab, "grab_cloth_thud", .9)
for j, tt in enumerate((36.8, 37.2, 37.9, 38.4, 38.9)):
    sx(rustle(.5, 1.0), tt-.1, "struggle_cloth_%d" % j, .55, rng.uniform(-.4, .4))
for tt, nm in ((37.0, "wood_smash"), (37.6, "chair_topple"), (38.15, "wood_smash2"), (38.7, "wall_crack")):
    sx(A(crack(.7, 1.3), thud(65, .5)*.6, dust(.8)*.4), tt, nm, .8, rng.uniform(-.4, .4))
sx(ember(1.0, 60, 1)*env(1, .01, .5), 38.0, "embers_burst", .6)
sx(whoosh(.8, 300, 2800, .6), 39.2, "pushed_out_whoosh", .45)
# --- outside: cold wind, cloud slides, wind dies, sub drop
sx(wind_bed(1.6, 1.3)*env(1.6, .2, .3), t_out, "outside_blizzard_gust", .7)
sx(wind_bed(1.0)*np.linspace(1, 0, int(1.0*SR))**1.5, t_cloud-0.1, "wind_dies", .7)
for tt, nm in ((t_cloud+.1, "silence_gap_begin"),): cue(nm, tt, t_hold-t_cloud-.1)
sx(np.sin(2*np.pi*np.cumsum(70*np.exp(-T(3.0)/.8)+26)/SR)*np.exp(-T(3.0)/1.5)*np.minimum(T(3.0)/.05, 1), t_hold, "sub_drop_hold", 1.0)
sx(impact(2.4)*.6, t_turn, "turn_crash_impact", .6)
sx(A(boom(1.4, 60, 24), whoosh(1.5, 2500, 200, .5)*.4), t_drain+.3, "strength_drain", .7)
sx(wind_bed(3.0, .5)*env(3, 1, 1.5), t_drain+.5, "cold_wind_returns", .35)
# --- curse, sword, pyre
sx(A(whoosh(1.0, 3000, 400, .6)*.6, boom(1.0, 55, 28)*.6), t_curse-.2, "curse_swell", .5)
sx(sword_draw(), t_sword-.35, "sword_unsheath", .8, .3)
sx(whoosh(.45, 2500, 8000, .6)*.7, t_sword-.02, "sword_flash_shing", .55)
sx(A(thud(85, .9)*1.1, crack(.3, .5)), t_sword+.38, "sword_cut_thud", .9)
sx(fire_roar(3.2), t_pyre, "pyre_ignite_roar", .9, 0); sx(ember(4.0, 40, 1)*env(4, .1, 1.5), t_pyre, "pyre_crackle", .7)
# --- warm campfire, then dying
sx(ember(3.2, 18, .8)*env(3.2, .4, .4), t_calm, "campfire_crackle_warm", .6, -.2)
sx(lp(noise(3.2), 400, 2)*env(3.2, .8, .8)*.6, t_calm, "campfire_warm_hum", .3)
sx(ember(2.0, 8, .6)*np.linspace(1, 0, int(2.0*SR)), t_dim, "fire_dying_crackle", .6, -.2)
sx(thud(50, .8)*.6, 61.5, "last_ember_settle", .35)
# --- cut -> 0.8 s silence -> breath behind neck just before whisper
cue("silence_0.8s", t_cut, t_wh-t_cut)
br = bp(noise(.5), 900, .8)*np.sin(np.pi*T(.5)/.5)**2*2.4+lp(noise(.5), 350, 1)*np.sin(np.pi*T(.5)/.5)**2*.6
sx(br, t_wh-0.52, "breath_behind_neck", .13, .6)
# hard-silence zone sfx for 62.07..62.35 except nothing; fade sfx at cut for non-breath cues
fx = np.where((ta > t_cut-.02) & (ta < t_wh-0.55), 0.0, 1.0)
# whisper window: nothing after t_wh+... 
X.L *= fx; X.R *= fx
cues.append(dict(t=0.0, dur=0, cue="NOTE", note="music cut at 62.07, silence 0.8s incl. breath tail; music+sfx muted over whisper 62.85-64.6"))
tail = np.where((ta > t_wh-0.02) & (ta < 64.6), 0.0, 1.0); X.L *= tail; X.R *= tail; M.L *= tail; M.R *= tail
# ================= export =================
def save(B, name, ref):
    x = np.stack([B.L, B.R], 1)[:int(TOTAL*SR)]; x = x/ref
    x = np.tanh(x*1.3)/np.tanh(1.3)*.85; x[-int(.05*SR):] *= np.linspace(1, 0, int(.05*SR))[:, None]
    with wave.open(f"{H}/{name}", "wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1)*32767).astype("<i2").tobytes())
    print(name, round(len(x)/SR, 2), "peak", float(np.abs(x).max()))
save(M, "music.wav", np.percentile(np.abs(M.L[:int(TOTAL*SR)]), 99.9)*1.1); save(X, "sfx.wav", np.percentile(np.abs(X.L[:int(TOTAL*SR)]), 99.95)*1.1)
cues.sort(key=lambda c: c["t"])
json.dump(dict(duration=round(TOTAL, 2), narration=round(S["duration"], 2), cues=cues), open(f"{H}/sfx_cues.json", "w"), indent=1, ensure_ascii=False)
print("cues", len([c for c in cues if c["cue"] != "NOTE"]))
