#!/usr/bin/env python3
"""odin-aun score + SFX (numpy/scipy, no samples) -> music.wav. Drone + wind + heartbeat, stingers at hook / turning point / reveal, dry chewing, grass, coins.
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

# ---------- extra primitives (Norse palette)
def knock(g=1.0):   # one low wooden knock on a stone floor: thud + dry wood tick + short sub
    d = 1.1; t = T(d); x = boom(d, 118, 46, 16, 0.16)*1.1 + bp(noise(d), 180, 1400)*np.exp(-t/0.03)*1.1 + np.sin(2*np.pi*205*t)*np.exp(-t/0.05)*0.45 + boom(d, 55, 30, 5, 0.5)*0.5
    return np.tanh(x*1.5)*g*0.9
def caw(g=1.0, d=0.55, f0=620):   # raven caw: gritty falling pulse with formant
    t = T(d); f = f0*(1.15-0.45*t/d) ; ph = 2*np.pi*np.cumsum(f)/SR
    x = sum(np.sin(h*ph)/h**0.8 for h in range(1, 9))*(0.6+0.4*np.sign(np.sin(2*np.pi*58*t)))
    x = bp(x, 400, 2600)*np.minimum(t/0.03, 1)*np.exp(-t/0.22)
    return x*0.55*g
def crackle(d, g=1.0, dens=18):   # fire: sparse clicks + low flutter
    out = lp(noise(d), 260, 2)*0.25*(0.6+0.4*np.sin(2*np.pi*0.7*T(d)))
    for _ in range(int(d*dens)):
        L = rng.uniform(0.004, 0.02); i = int(rng.uniform(0, d-0.05)*SR); y = hp(noise(L), 1500)*np.exp(-T(L)/0.004)*rng.uniform(0.3, 1.0)*0.9; out[i:i+len(y)] += y[:len(out)-i]
    return out*np.minimum(T(d)/0.4, 1)*np.minimum((d-T(d))/0.5, 1)*g
def creak(d=1.4, g=1.0):   # rope / branch creak
    t = T(d); f = 180 + 60*np.sin(2*np.pi*2.3*t) + 40*np.sin(2*np.pi*7*t); ph = 2*np.pi*np.cumsum(f)/SR
    x = bp(sum(np.sin(h*ph)/h for h in range(1, 7)), 300, 1600)*(0.5+0.5*np.sin(2*np.pi*5*t))**2
    return x*np.minimum(t/0.2, 1)*np.minimum((d-t)/0.4, 1)*g*0.6
def stomp(g=1.0):   # crowd step: heavy low thud
    d = 0.5; t = T(d); return np.tanh((boom(d, 90, 36, 14, 0.15)*1.3 + bp(noise(d), 150, 900)*np.exp(-t/0.05))*1.3)*g
def gulp(g=1.0):
    d = 0.35; t = T(d); f = 260 - 140*t/d; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/d)**1.5*0.35*g
def torchout(g=1.0): return puff(g)
def bird(g=1.0):
    d = rng.uniform(0.08, 0.2); t = T(d); f = rng.uniform(2600, 4200)*(1+0.3*np.sin(2*np.pi*rng.uniform(6, 14)*t)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/d)**0.7*0.22*g
def sweep_up(d=2.0, g=1.0):
    t = T(d); f = 60*(8**(t/d)); return np.sin(2*np.pi*np.cumsum(f)/SR)*(t/d)**2*g*0.5 + hp(noise(d), 2000)*(t/d)**3*0.25*g

# ---------- time mapping not needed here: all cues come from sections.json / words.json
def fwn(word, after=0.0, nth=0): return fw(word, after, nth)
S_ = SE
def wsent(uid, word, nth=0):   # word start inside sentence uid
    a, b = SE[uid]["start"]-0.01, SE[uid]["end"]+0.05
    c = [w for w in W if a <= w["start"] <= b and w["word"].lower().strip(".,?!:'\"") == word]; return c[nth]["start"]
def wend(uid, word, nth=0):
    a, b = SE[uid]["start"]-0.01, SE[uid]["end"]+0.05
    c = [w for w in W if a <= w["start"] <= b and w["word"].lower().strip(".,?!:'\"") == word]; return c[nth]["end"]
TOT = S["duration"]
KN = [wend("afraid", "son")-0.05, wend("ten1", "son")-0.05, wend("ten2", "son")-0.05, wend("ten3", "son")-0.05, wsent("wept", "paid"), wsent("sixth", "sixth"), wsent("seventh", "seventh"), wsent("eighth", "eighth"), wsent("ninth", "horn")]
CUT_SW0, CUT_SW1 = SE["swedes"]["start"]-0.08, SE["swedes"]["start"]+0.3      # music off 0.3 s at the doorway
T_NO = wsent("swedes", "no")
CUT_FP = SE["crows"]["start"]-0.04                                              # false-peace music + birds die
CUT_FIN = SE["odin"]["start"]-0.42                                              # dark drone dies 0.42 s before the whisper
T_WH = SE["odin"]["start"]
P = {"knocks": KN, "hook_hit": 0.0, "hook_str": wsent("hook", "this")-0.02, "swedes_cut": CUT_SW0, "swedes_back": CUT_SW1, "no": T_NO, "died": SE["died"]["start"], "today": SE["today"]["start"],
     "cut_fp": CUT_FP, "cut_fin": CUT_FIN, "whisper": T_WH, "whisper_end": SE["odin"]["end"], "reveal_caw": SE["odin"]["end"]+0.15, "total": TOT, "branches": wsent("crows", "branches"), "shadows": SE["shadows"]["start"]}
json.dump(P, open(f"{H}/cues.json", "w"), indent=1)
N = int(TOT*SR)+SR*3
MUS = np.zeros(N); SFX = np.zeros(N); tt = np.arange(N)/SR
def env_curve(pts): return np.interp(tt, [p[0] for p in pts], [p[1] for p in pts])
# ---------- music bus: bowed open-fifth drone (D1/A1/D2) + sub, slow heart, swells
inten = env_curve([(0, .45), (3.5, .5), (5, .35), (24, .55), (27, .5), (36, .6), (40, .65), (KN[1], .75), (KN[4], .85), (KN[6], .95), (SE["more"]["start"], 1.0), (SE["swedes"]["start"]-0.1, 1.0), (SE["died"]["start"], .5), (SE["today"]["start"]-0.3, .1), (SE["today"]["start"], 0.0), (CUT_FP, 0.0), (CUT_FP+0.2, .55), (SE["shadows"]["start"], .8), (CUT_FIN, 1.0), (TOT, 0)])
d_ = np.zeros(N)
for f, a, dt in [(36.7, 1.0, 0.0), (55.0, 0.6, 0.003), (73.4, 0.38, -0.002), (49.0, 0.25, 0.0), (110.0, 0.14, 0.004), (220.0, 0.05, 0.002)]:
    ph = 2*np.pi*np.cumsum(f*(1+dt)*(1+0.004*np.sin(2*np.pi*0.06*tt+f))*np.ones(N))/SR
    d_ += a*(np.sin(ph) + 0.4*np.sin(2*ph) + 0.18*np.sin(3*ph))*(0.75+0.25*np.sin(2*np.pi*(0.09+f/1100)*tt+f))
d_ = d_*0.34 + lp(noise(TOT+3), 140, 2)[:N]*0.8*(0.5+0.5*np.sin(2*np.pi*0.045*tt))
MUS += d_*inten*0.9
# pads: Yggdrasil (cold open fifth + 9th), Odin judges, Aun fear, turning-point tension
put(MUS, pad([73.4, 110, 164.8], 5.6, 0.45, 0.55), SE["legend"]["start"]-0.2)
put(MUS, pad([55, 82.4, 123.5], 4.6, 0.5, 0.5), SE["blood"]["start"]-0.1)
put(MUS, pad([73.4, 110, 146.8, 174.6], 4.2, 0.42, 0.5), SE["law"]["start"]-0.1)
put(MUS, pad([55, 82.4, 98], 6.0, 0.5, 0.5), SE["more"]["start"]-0.3)
# heartbeat grows with the sons gone, stops at the Swedes' cut
def heartline(t0, t1, bpm0, bpm1, g0, g1):
    t = t0
    while t < t1:
        u = (t-t0)/(t1-t0); bpm = bpm0+(bpm1-bpm0)*u; gg = g0+(g1-g0)*u
        put(MUS, heart(), t, gg); put(MUS, heart(), t+0.21, gg*0.6); t += 60/bpm
heartline(0.0, 3.4, 50, 62, 0.45, 0.65)
heartline(SE["wept"]["start"], CUT_SW0, 54, 96, 0.3, 0.9)
# stingers: hook (cold hit + the child-eyes hit), hook whoosh, Odin eye (soft), crash at "no"
put(MUS, impact(2.4), P["hook_hit"], 0.5); put(MUS, impact(2.6), P["hook_str"], 0.85); put(MUS, whoosh(0.5, 400, 5000, .8, rev=True), P["hook_str"]-0.45, 0.6)
put(MUS, boom(3.4, 60, 24, 3, 1.4), T_NO-0.05, 1.0); put(MUS, impact(2.6), T_NO, 0.7); put(MUS, whoosh(0.8, 200, 3000, .75, rev=True), CUT_SW1-0.1, 0.7)
# music hard cut at the doorway (0.3 s of near silence, SFX bus keeps wind)
for a_, b_ in [(CUT_SW0, CUT_SW1)]:
    ia, ib = int(a_*SR), int(b_*SR); MUS[ia:ib] = 0; MUS[ia-int(0.005*SR):ia] *= np.linspace(1, 0, int(0.005*SR))
# false peace (nhip 1): warm major pad + soft pluck melody, then dies at the crows
t0 = SE["today"]["start"]; fp = pad([293.7, 369.9, 440, 587.3], CUT_FP-t0, 0.55, 1.0); put(MUS, fp, t0)
for k, f in enumerate([587.3, 740, 880, 740, 587.3, 440]):
    t = T(0.9); put(MUS, np.sin(2*np.pi*f*t)*np.exp(-t/0.28)*0.12, t0+0.2+k*0.62)
# hard cut of the false-peace music (also kills the drone swell tail)
ic = int(CUT_FP*SR); MUS[ic:ic+int(0.3*SR)] *= 0; MUS[ic-int(0.005*SR):ic] *= np.linspace(1, 0, int(0.005*SR))
# dark drone swell (nhip 2 -> 3), and the final hard cut before the whisper
put(MUS, boom(4.0, 48, 26, 2, 1.8), SE["shadows"]["start"]-1.0, 0.6)
put(MUS, sweep_up(CUT_FIN-(SE["shadows"]["start"]-0.8), 0.9), SE["shadows"]["start"]-0.8, 0.6)
cf = int(CUT_FIN*SR); MUS[cf:] = 0; MUS[cf-int(0.005*SR):cf] *= np.linspace(1, 0, int(0.005*SR))
# ---------- SFX bus
# hook: cold hearth + a soft thud heartbeat (NOT a knock), breath
put(SFX, crackle(4.2, 0.6), 0.0)
# knocks (the 9 sons)
for k, t_ in enumerate(KN): put(SFX, knock(1.0), t_, 1.0)
# Yggdrasil / grove wind, rope creak, spear glint, rune hum
wind_env = env_curve([(0, .1), (3.5, .2), (4.0, .5), (13.0, .6), (SE["monk"]["start"], .35), (SE["blood"]["start"], .45), (SE["name"]["start"], .3), (SE["swedes"]["start"], .35), (SE["died"]["start"], .12), (SE["today"]["start"], .08), (CUT_FP, .5), (SE["shadows"]["start"], .85), (T_WH, .7), (TOT-0.5, .45), (TOT, .1)])
wn = bp(noise(TOT+3), 180, 1500)[:N]; wn = wn*(0.6+0.4*np.sin(2*np.pi*0.16*tt+1.3)*np.sin(2*np.pi*0.07*tt))*0.9 + hp(noise(TOT+3), 3500)[:N]*0.05*wind_env
SFX += wn*wind_env*0.65
put(SFX, creak(1.6, 0.9), SE["legend"]["start"]+1.2); put(SFX, creak(1.4, 0.8), SE["legend"]["start"]+2.4)
put(SFX, shimmer(1.6, 2400, 0.5), SE["pierce"]["start"]-0.3)                       # spear glint
put(SFX, shimmer(1.8, 1500, 0.55), SE["pierce"]["start"]+2.4)                       # rune glow
# German monk: quill scratches
for k in range(9): put(SFX, bp(noise(0.25), 1500, 5500)*np.exp(-T(0.25)/0.09)*0.18, SE["monk"]["start"]+0.8+k*0.33+rng.uniform(0, 0.1))
# battlefield: crows
for k, d in enumerate([0.1, 0.9, 1.5]): put(SFX, caw(0.8, 0.5, 600+40*k), SE["sagas"]["start"]+1.2+d)
put(SFX, caw(0.7, 0.5, 560), SE["blood"]["start"]+2.2)
# hall fire from the saga proper until the lights die
for a_, b_ in [(SE["name"]["start"]-0.5, SE["swedes"]["start"]-0.1)]: put(SFX, crackle(b_-a_, 0.55, 14), a_)
# law: low drone drop, odin's hand
put(SFX, boom(2.4, 55, 28, 3, 1.0), SE["law"]["start"]+1.4, 0.5)
put(SFX, shimmer(1.6, 1300, 0.45), SE["sixty"]["start"]+0.8)                        # years returning
# torches snuffed one by one after each rite (puff) + dust
for t_ in KN[1:4]+KN[5:]: put(SFX, puff(0.7), t_+0.35)
# chair carried: wood creak + shuffling, dust
put(SFX, creak(2.6, 1.0), SE["carried"]["start"]+0.3)
put(SFX, bp(noise(2.4), 200, 1200)*(0.5+0.5*np.sin(2*np.pi*2.4*T(2.4)))*0.18, SE["carried"]["start"]+0.5)
# horn / milk gulp
for k in range(3): put(SFX, gulp(0.9), wsent("ninth", "horn")+0.5+k*0.55)
# nine sons gone: torches along the wall go out (puff x several)
for k in range(5): put(SFX, puff(0.6), SE["more"]["start"]+0.3+k*0.45)
# the crowd steps up (slow-mo) at "no"
for k in range(3): put(SFX, stomp(1.0), T_NO-0.1+k*0.28, 0.9-0.1*k)
# Aun dies: fire gutters out (long puff + low settling)
put(SFX, puff(1.2), SE["died"]["start"]+0.2); put(SFX, boom(2.0, 48, 28, 3, 0.9), SE["died"]["start"]+0.25, 0.4)
put(SFX, inhale(1.0, 0.6), SE["died"]["start"]+1.5)
# false peace: birds + soft wind + grass; stop dead at the crows
for k in range(11): put(SFX, bird(0.9), t0+0.05+k*0.3+rng.uniform(0, 0.15))
ic2 = int(CUT_FP*SR); SFX[ic2:ic2+int(0.8*SR)] *= 0.12     # the world holds its breath (wind floor only)
# nhip 2: crows silent, branches sway: creaks
for k in range(4): put(SFX, creak(1.3, 0.8), P["branches"]-0.3+k*0.5)
put(SFX, creak(2.0, 1.0), SE["shadows"]["start"]); put(SFX, creak(2.0, 0.8), SE["shadows"]["start"]+0.9)
# silence floor around the whisper: kill SFX near it except the wind (0.4 s)
sl = (tt >= CUT_FIN) & (tt < T_WH-0.02); SFX[sl] *= 0.2
# reveal: one caw + soft stinger (no flash), then low drone under the CTA
put(SFX, caw(1.0, 0.7, 540), P["reveal_caw"]); put(SFX, shimmer(1.8, 900, 0.45), P["reveal_caw"]-0.05); put(SFX, boom(1.8, 55, 30, 3, 0.7), P["reveal_caw"]-0.02, 0.3)
put(SFX, boom(3.0, 46, 26, 2, 1.3), SE["cta"]["start"]-0.1, 0.35)
x = MUS + SFX
x = x[:int(TOT*SR)+int(0.5*SR)]; x = np.tanh(x*0.9)/0.9
x = x/np.max(np.abs(x))*0.9
with wave.open(f"{H}/music.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes())
print("music.wav", round(len(x)/SR, 2), "s; knocks", [round(k, 2) for k in KN], "cut_fin", round(CUT_FIN, 2), "whisper", round(T_WH, 2))
