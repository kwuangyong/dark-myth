#!/usr/bin/env python3
"""erysichthon score + SFX (numpy/scipy, no samples) -> music.wav. Drone + wind + heartbeat, stingers at hook / turning point / reveal, dry chewing, grass, coins.
NO war drums. Music bus is hard-cut before the whisper (SFX bus keeps running: wind + chewing). Run: python3 make_music.py"""
import json, os, wave
import numpy as np
from scipy.signal import lfilter
H = os.path.dirname(os.path.abspath(__file__)); SR = 44100
rng = np.random.default_rng(11)
W = json.load(open(f"{H}/words.json")); S = json.load(open(f"{H}/sections.json"))
SE = {s["id"]: s for s in S["sentences"]}
TOTAL = S["duration"] + 1.0
def T(n): return np.arange(int(n*SR))/SR
def lp(x, fc, order=2):
    a = np.exp(-2*np.pi*fc/SR)
    for _ in range(order): x = lfilter([1-a], [1, -a], x)
    return x
def hp(x, fc): return x - lp(x, fc, 1)
def bp(x, lo, hi): return lp(x, hi, 2) - lp(x, lo, 2)
def noise(d): return rng.standard_normal(int(d*SR))
N = int(TOTAL*SR)+SR*3
MUS = np.zeros(N); SFX = np.zeros(N)
def put(buf, x, t, g=1.0):
    i = int(t*SR)
    if i < 0 or i >= N: return
    x = x[:N-i]; buf[i:i+len(x)] += x*g
def fw(word, after=0.0, nth=0):
    c = [w for w in W if w["word"].lower().strip(".,?!:'\"") == word.lower() and w["start"] >= after]; return c[nth]["start"]
def env_curve(pts):   # piecewise-linear gain curve over the whole timeline
    tt = np.arange(N)/SR; return np.interp(tt, [p[0] for p in pts], [p[1] for p in pts])
# ---------- primitives
def boom(d=1.4, f0=80, f1=34, k=6, dec=0.4):
    t = T(d); f = f1 + (f0-f1)*np.exp(-t*k); ph = 2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t/dec)*(1-np.exp(-t/0.004))
def impact(d=2.6):
    t = T(d); x = boom(d, 90, 28, 6, 0.5) + 0.7*lp(noise(d), 1800, 2)*np.exp(-t/0.3) + 0.3*np.sin(2*np.pi*140*t)*np.exp(-t/0.2)
    return np.tanh(x*1.6)*0.8
def heart(): return boom(0.35, 62, 38, 14, 0.10)
def whoosh(d=0.9, f0=300, f1=4500, peak=0.5, rev=False):
    t = T(d); n = noise(d); out = np.zeros(len(t)); seg = 6
    for i in range(seg):
        a, b = int(i*len(t)/seg), int((i+1)*len(t)/seg); fc = f0*(f1/f0)**((i+.5)/seg)
        out[a:b] = (lp(n, fc*1.4, 2) - lp(n, fc*0.5, 2))[a:b]*(1.0+i*0.15)
    env = np.exp(-((t/d-peak)**2)/(2*0.18**2)); out = out*env*6
    return out[::-1] if rev else out
def shimmer(d=1.6, f=2200, g=1.0):   # glassy rising stinger (reveal / morph)
    t = T(d); x = sum(np.sin(2*np.pi*f*r*(1+0.002*k)*t + k) for k, r in enumerate([1, 1.5, 2.01, 2.99]))*0.25
    return (x*(0.6+0.4*np.sin(2*np.pi*7*t)) + hp(noise(d), 5000)*0.15)*np.minimum(t/0.4, 1)*np.exp(-np.maximum(t-0.5, 0)/0.5)*g
def pad(freqs, d, g=1.0, bright=1.0):
    t = T(d); x = np.zeros(len(t))
    for f in freqs:
        for dt in (-0.004, 0.004):
            ph = 2*np.pi*f*(1+dt)*t; x += sum(np.sin(h*ph)/h for h in range(1, 6))*0.12*bright
    return x*np.minimum(t/(d*0.4), 1)*np.minimum((d-t)/(d*0.3), 1)*g
def chop(g=1.0):    # axe into oak: thud + woody crack + short rattle
    d = 0.9; t = T(d); x = boom(d, 130, 55, 18, 0.12)*1.0 + bp(noise(d), 300, 2500)*np.exp(-t/0.05)*1.4 + np.sin(2*np.pi*310*t)*np.exp(-t/0.05)*0.4
    return np.tanh(x*1.4)*g*0.9
def groan(d=2.2, g=1.0):   # oak groan: low wobbling saw through resonant filter + creak ticks
    t = T(d); f = 78 - 22*t/d + 4*np.sin(2*np.pi*5.2*t); ph = 2*np.pi*np.cumsum(f)/SR
    x = sum(np.sin(h*ph)/h for h in range(1, 12)); x = lp(x, 700, 2)*1.6
    ck = bp(noise(d), 800, 2600)*(np.sin(2*np.pi*17*t) > 0.92)*0.6
    return (x*0.5 + ck)*np.minimum(t/0.3, 1)*np.minimum((d-t)/0.9, 1)*g
def chew(d, g=1.0, rate=4.2, t0=0.0):   # dry, soft chewing: irregular filtered crunch bursts + low jaw thump (not wet)
    out = np.zeros(int(d*SR)); t = 0.0
    while t < d-0.1:
        L = rng.uniform(0.035, 0.07); n = noise(L); tt = T(L)
        x = bp(n, 700, 3800)*np.exp(-tt/0.012)*rng.uniform(0.5, 1) + hp(noise(L), 5000)*np.exp(-tt/0.004)*0.25*(rng.random() < 0.6)
        th = np.sin(2*np.pi*rng.uniform(85, 120)*tt)*np.exp(-tt/0.03)*0.5
        i = int(t*SR); y = (x*1.6 + th)[:len(out)-i]; out[i:i+len(y)] += y
        t += 1/rate*rng.uniform(0.75, 1.3)
    return out*np.minimum(T(d)/0.2, 1)*np.minimum((d-T(d))/0.3, 1)*g
def rip(g=1.0, d=0.28):   # tearing grass: quick dry rips
    t = T(d); x = hp(noise(d), 1800)*(0.5+0.5*np.sin(2*np.pi*40*t))*np.exp(-t/0.07) + bp(noise(d), 300, 900)*np.exp(-t/0.05)*0.5
    return x*g
def gnash(d, g=1.0):   # teeth grinding on frozen grass: stacked rips + ticking
    out = np.zeros(int(d*SR)); t = 0
    while t < d-0.3:
        y = rip(rng.uniform(0.5, 1)); i = int(t*SR); y = y[:len(out)-i]; out[i:i+len(y)] += y; t += rng.uniform(0.16, 0.34)
    return out*g
def stomach(d=1.4, g=1.0):
    t = T(d); f = 70 + 40*np.sin(2*np.pi*1.3*t)*np.exp(-t/0.8); x = np.sin(2*np.pi*np.cumsum(f)/SR)*0.6 + lp(noise(d), 220, 2)*8*(0.5+0.5*np.sin(2*np.pi*6*t+1))
    return x*np.minimum(t/0.25, 1)*np.minimum((d-t)/0.5, 1)*g*0.6
def puff(g=1.0):   # candle snuffed
    d = 0.5; t = T(d); return (hp(noise(d), 2500)*np.exp(-t/0.06)*0.9 + bp(noise(d), 600, 1800)*np.exp(-t/0.15)*0.5)*g
def coins(n=7, d=1.4, g=1.0):
    out = np.zeros(int(d*SR))
    for k in range(n):
        t0 = rng.uniform(0, d*0.6); f = rng.uniform(2800, 5600); dl = rng.uniform(0.25, 0.5); tt = T(dl)
        y = (np.sin(2*np.pi*f*tt) + 0.5*np.sin(2*np.pi*f*2.76*tt))*np.exp(-tt/0.08)*rng.uniform(0.3, 0.8)*0.5; i = int(t0*SR); y = y[:len(out)-i]; out[i:i+len(y)] += y
    return out*g
def leaves(d=1.8, g=1.0):
    t = T(d); return hp(noise(d), 2500)*(0.5+0.5*np.sin(2*np.pi*13*t+np.cumsum(rng.standard_normal(len(t)))*0.02))*np.sin(np.pi*t/d)**1.2*0.35*g
def inhale(d=1.0, g=1.0):
    t = T(d); return bp(noise(d), 500, 2800)*(t/d)**1.5*np.minimum((d-t)/0.05, 1)*0.9*g
def chirp(g=1.0):
    d = rng.uniform(0.09, 0.2); t = T(d); f = rng.uniform(2800, 4600)*(1+0.35*np.sin(2*np.pi*rng.uniform(6, 14)*t)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/d)**0.7*0.25*g
def cricket(d, g=1.0):
    t = T(d); gate = (np.sin(2*np.pi*3.3*t) > -0.1)*(0.5+0.5*np.sin(2*np.pi*27*t)); return np.sin(2*np.pi*4300*t)*gate*0.05*g*np.minimum(t/0.5, 1)*np.minimum((d-t)/0.5, 1)
def hoof_gallop(d=1.0, g=1.0):
    out = np.zeros(int(d*SR))
    for k, t0 in enumerate(np.arange(0, d-0.15, 0.17)): y = boom(0.12, 180, 90, 40, 0.04); i = int(t0*SR); out[i:i+len(y)] += y[:len(out)-i]*(0.6+0.4*(k % 2))
    return out*g
# ---------- key times
CUT = SE["shoots"]["end"] + 0.2            # music hard-cut (before the whisper)
T_WH = SE["still"]["start"]
P = {"hook_hit": 0.0, "hook_str": 2.1, "chop1": SE["bled"]["start"]-0.45, "oakbled": fw("bled"), "curse": SE["curse"]["start"], "arm": fw("arm", 46)-0.15, "snuff": SE["left"]["start"]-0.55,
     "reveal": T_WH-0.25, "cut": CUT, "table": fw("table"), "crown": fw("crown")-0.1, "shape": fw("shape"), "shoots": SE["shoots"]["start"]}
json.dump(P, open(f"{H}/cues.json", "w"), indent=1)
# ---------- music bus: drone + heart
tt = np.arange(N)/SR
inten = env_curve([(0, .45), (3, .5), (6, .35), (11, .3), (15.5, .7), (18, .4), (22, .55), (26, .65), (34, .9), (40, .8), (43, .95), (P["arm"], 1.0), (P["snuff"], .0), (P["snuff"]+2.0, .3), (SE["left"]["start"], .4), (SE["shoots"]["start"]-0.1, .2), (SE["shoots"]["start"], .0), (TOTAL, .0)])
d_ = np.zeros(N)
for f, a, dt in [(36.7, 1.0, 0.0), (55.0, 0.55, 0.003), (73.4, 0.4, -0.002), (38.9, 0.5, 0.0), (110.0, 0.12, 0.004)]:
    ph = 2*np.pi*np.cumsum(f*(1+dt)*(1+0.004*np.sin(2*np.pi*0.07*tt+f))*np.ones(N))/SR
    d_ += a*(np.sin(ph) + 0.35*np.sin(2*ph))*(0.75+0.25*np.sin(2*np.pi*(0.11+f/900)*tt+f))
d_ = d_*0.34 + lp(noise(TOTAL+3), 140, 2)[:N]*0.9*(0.5+0.5*np.sin(2*np.pi*0.05*tt))
MUS += d_*inten*0.9
# slow minor pad swells (dryad curse bar, Demeter warmth, turning point tension)
put(MUS, pad([73.4, 110, 116.5], 4.6, 0.55, 0.6), P["curse"]-0.4)      # curse: low minor, dark
put(MUS, pad([146.8, 220, 293.7, 369.9], 3.4, 0.28, 0.9), SE["harvest"]["start"]-0.3)   # Demeter: golden fifth + major third
put(MUS, pad([55, 82.4, 98], 5.2, 0.5, 0.5), SE["arm"]["start"]-0.5)      # turning point tension
# false peace (nhip 1): warm major pad + soft plucks, cut hard at CUT
fp = pad([293.7, 369.9, 440, 587.3], CUT-P["shoots"]+0.0, 0.6, 1.0); put(MUS, fp, P["shoots"])
for k, f in enumerate([587.3, 740, 880, 740, 587.3]):
    t = T(0.8); put(MUS, np.sin(2*np.pi*f*t)*np.exp(-t/0.25)*0.12, P["shoots"]+0.15+k*0.5)
# heartbeat: lub-dub, tempo grows with the hunger; stops dead at the music cut
def heartline(t0, t1, bpm0, bpm1, g0, g1):
    t = t0
    while t < t1:
        u = (t-t0)/(t1-t0); bpm = bpm0+(bpm1-bpm0)*u; gg = g0+(g1-g0)*u
        put(MUS, heart(), t, gg); put(MUS, heart(), t+0.21, gg*0.6); t += 60/bpm
heartline(0.0, 3.0, 54, 70, 0.5, 0.7)
heartline(SE["simple"]["start"], P["arm"], 52, 100, 0.35, 0.95)
# stingers
put(MUS, impact(2.4), P["hook_hit"], 0.55); put(MUS, impact(2.6), P["hook_str"], 0.9); put(MUS, whoosh(0.5, 400, 5000, .8, rev=True), P["hook_str"]-0.45, 0.6)
put(MUS, boom(3.0, 60, 24, 3, 1.2), P["arm"]+0.1, 1.0); put(MUS, whoosh(0.9, 200, 3000, .75, rev=True), P["arm"]-0.8, 0.7)      # slow-mo crash: reverse swell -> sub drop
put(MUS, impact(2.2), SE["bled"]["start"]-0.45, 0.45)
# ---------- SFX bus
# hook: dry chewing under the opening eye
put(SFX, chew(2.0, 0.55, 4.0), 0.1)
# grove: crickets + soft wind; chops, groan, leaves
put(SFX, cricket(6.0, 1.0), SE["legend"]["start"]); put(SFX, cricket(4.0, 0.7), SE["bled"]["start"])
for k, dt in enumerate([0.0, 0.5]): put(SFX, chop(1.0), P["chop1"]+dt)
put(SFX, groan(2.4, 0.9), P["chop1"]+0.9); put(SFX, leaves(2.0, 1.0), SE["curse"]["start"]-0.5)
# Scythia: wind + ice, gnashing, inhale
wind_env = env_curve([(0, .12), (3, .18), (10, .2), (15.5, .25), (SE["harvest"]["start"]+2.2, .4), (SE["harvest"]["start"]+3.2, 1.0), (SE["bone"]["start"]+4.2, .9), (SE["simple"]["start"], .25), (36, .22), (P["arm"], .15), (SE["left"]["start"], .35), (P["shoots"]-0.1, .1), (P["cut"], .2), (P["reveal"], .65), (TOTAL-0.6, .5), (TOTAL, .2)])
wn = bp(noise(TOTAL+3), 180, 1500)[:N]; wn = wn*(0.6+0.4*np.sin(2*np.pi*0.18*tt+1.3)*np.sin(2*np.pi*0.07*tt))*0.9 + hp(noise(TOTAL+3), 3500)[:N]*0.05*wind_env
SFX += wn*wind_env*0.7
put(SFX, gnash(3.4, 0.9), SE["bone"]["start"]+1.5); put(SFX, inhale(0.9, 0.9), fw("breathed")-0.1)
# hunger: stomach + feasting crunch, sold: coins, morph shimmer, gallop
put(SFX, chew(1.6, 0.6, 5.5), SE["table"]["start"]-0.2); put(SFX, stomach(1.5, 1.0), P["table"]-0.1)
put(SFX, coins(8, 1.4, 0.8), P["crown"]); put(SFX, hoof_gallop(0.9, 0.5), fw("horses")-0.15)
put(SFX, shimmer(1.8, 1800, 0.9), P["shape"]-0.1); put(SFX, whoosh(1.0, 400, 3500, .5), P["shape"]-0.2, 0.5)
# turning point: candle snuff, then dry chewing + bone crack of the shadow on the wall (sound only, kept soft)
put(SFX, puff(1.0), P["snuff"])
put(SFX, chew(1.5, 0.75, 3.3), fw("arm", 46)+0.55)
for t0 in (fw("arm", 46)+1.0, fw("arm", 46)+1.45): put(SFX, np.pad(bp(noise(0.08), 500, 2200)*np.exp(-T(0.08)/0.015)*1.3, (0, int(0.07*SR))) + boom(0.15, 120, 70, 30, 0.04)*0.7, t0, 0.8)
# nhip 2: silence 0.4 s then chewing in the wind, reveal stinger (soft), whisper follows
put(SFX, chew(T_WH-0.25-(CUT+0.4)+0.1, 0.8, 3.0), CUT+0.4)
put(SFX, shimmer(1.8, 900, 0.5), P["reveal"]); put(SFX, boom(1.8, 55, 30, 3, 0.7), P["reveal"]+0.05, 0.35)
# birds (false peace)
for k in range(9): put(SFX, chirp(0.8), P["shoots"]+0.1+k*0.28+rng.uniform(0, 0.15))
# CTA tail: low drone under the last line, never loud
put(SFX, boom(2.6, 48, 26, 2, 1.1), SE["cta"]["start"]-0.1, 0.4)
# hard cut: kill the music bus at CUT (5 ms fade), SFX bus keeps going
cut_i = int(CUT*SR); MUS[cut_i:] = 0; MUS[cut_i-int(0.005*SR):cut_i] *= np.linspace(1, 0, int(0.005*SR))
# a muted wide-open room tone just after the cut: absolute silence 0.4 s for SFX too (except wind floor)
sl = (tt >= CUT) & (tt < CUT+0.4); SFX[sl] *= 0.12
x = MUS + SFX
x = x[:int(TOTAL*SR)]; x = np.tanh(x*0.9)/0.9
x = x/np.max(np.abs(x))*0.9
with wave.open(f"{H}/music.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes())
print("music.wav", round(len(x)/SR, 2), "s; cut", round(CUT, 2), "whisper", round(T_WH, 2))
