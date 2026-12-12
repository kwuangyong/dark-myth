#!/usr/bin/env python3
"""marsyas score + SFX, pure synthesis (numpy/scipy) -> music.wav (48k mono). Cues from scenes-timing.json / words.json. No samples, no licences."""
import json, wave
from pathlib import Path
import numpy as np
from scipy.signal import lfilter
H = Path(__file__).resolve().parent; SR = 48000
rng = np.random.default_rng(7)
S = json.load(open(H/"scenes-timing.json")); W = json.load(open(H/"words.json"))
sc = {s["scene"]: s["start"] for s in S["scenes"]}; ed = {s["scene"]: s["end"] for s in S["scenes"]}
TOTAL = S["duration"] + 1.5; WH = S["whisper_start"]; CUT = WH - 0.45   # music hard cut
buf = np.zeros(int(TOTAL*SR)); N = len(buf)
def T(d): return np.arange(int(d*SR))/SR
def lp(x, fc, o=2):
    a = np.exp(-2*np.pi*fc/SR)
    for _ in range(o): x = lfilter([1-a], [1, -a], x)
    return x
def hp(x, fc): return x - lp(x, fc, 1)
def noise(d): return rng.standard_normal(int(d*SR))
def put(x, t, g=1.0):
    i = int(t*SR)
    if i < 0 or i >= N: return
    x = x[:N-i]; buf[i:i+len(x)] += x*g
def env_pts(pts):  # [(t,gain)] linear interp over full length
    tt = np.arange(N)/SR; return np.interp(tt, [p[0] for p in pts], [p[1] for p in pts])
def boom(d=1.6, f0=70, f1=32, k=5, dec=.5): t = T(d); f = f1+(f0-f1)*np.exp(-t*k); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/dec)*(1-np.exp(-t/.005))
def heart(g=1.0):
    b = boom(.35, 62, 38, 18, .09)*0.9; out = np.zeros(int(.7*SR)); out[:len(b)] += b; i = int(.3*SR); out[i:i+len(b)] += b*0.6; return out*g
def pluck(f, d=1.6, bright=.5):   # Karplus-Strong
    n = int(SR/f); y = np.zeros(int(d*SR)); buf0 = rng.uniform(-1, 1, n)*bright + lp(rng.uniform(-1, 1, n), 3000, 1)*(1-bright)
    y[:n] = buf0
    for i in range(n, len(y)): y[i] = 0.4985*(y[i-n]+y[i-n+1 if i-n+1 < i else i-n])
    return y*np.exp(-T(d)/1.1)*0.5
def aulos(f, d=.5, g=1.0):   # reedy: odd-harmonic rich, breathy
    t = T(d); vib = 1+.004*np.sin(2*np.pi*5.5*t); ph = 2*np.pi*np.cumsum(f*vib)/SR
    x = np.sin(ph)+.6*np.sin(3*ph)+.4*np.sin(5*ph)+.25*np.sin(7*ph)+.1*np.sin(2*ph)
    x = x*0.3 + lp(noise(d), 4000, 1)*0.04
    e = np.minimum(t/.04, 1)*np.minimum((d-t)/.06, 1)
    return x*e*g
def wind(d, g=1.0, lo=250, hi=900):
    n = noise(d); t = T(d); sweep = lp(noise(d), 0.35, 2)*60; x = lp(n, lo, 2)*0+0
    seg = lp(n, 700, 2)-lp(n, 120, 2); m = 0.6+0.4*np.sin(2*np.pi*(0.13*t+np.cumsum(sweep)/SR*0))*np.sin(2*np.pi*0.31*t+1)
    return seg*m*np.minimum(t/1.0, 1)*np.minimum((d-t)/1.0, 1)*g*6
def whoosh_rev(d=1.0): t = T(d); n = noise(d); x = (lp(n, 1400, 2)-lp(n, 300, 2))*(t/d)**2.2; return x*5   # v2: darker
def impact(d=2.4, g=1.0): t = T(d); return (boom(d, 70, 30, 5, .7)+.4*lp(noise(d), 600, 2)*np.exp(-t/.3))*.6*g   # v2: soft, no tanh, no bright noise
def drip(g=1.0, f=1800):
    d = .25; t = T(d); fr = f*(1+1.3*np.exp(-t*30)); return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t/.05)*(1-np.exp(-t/.002))*.4*g
def ripple(d=1.5, g=1.0): t = T(d); n = lp(noise(d), 2200, 1)-lp(noise(d), 500, 1); return n*(0.5+0.5*np.sin(2*np.pi*7*t))*np.exp(-t/.5)*0.5*g
def flow(d, g=1.0):
    n = noise(d); t = T(d); x = lp(n, 1800, 2)-lp(n, 300, 2); return x*(0.7+0.3*np.sin(2*np.pi*.7*t))*np.minimum(t/.8, 1)*np.minimum((d-t)/.8, 1)*g*3
def chirp(g=1.0):
    d = .18; t = T(d); f = 3200+1500*np.sin(2*np.pi*14*t)*np.exp(-t/.1); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.07)*np.minimum(t/.01, 1)*.25*g
def stinger(t0, kind="hook"):
    if kind == "hook": put(impact(2.6, 1.0), t0); put(whoosh_rev(.8), max(t0-.0, 0), .0); put(aulos(220*0+ 233.08, 1.4, .5)*np.exp(-T(1.4)/.6), t0, .0)
    if kind == "rule":
        t = T(3.2); x = (np.sin(2*np.pi*55*t)+.5*np.sin(2*np.pi*82.4*t)+.3*np.sin(2*np.pi*110*t))*np.minimum(t/.3, 1)*np.exp(-t/1.8); put(x, t0, .9); put(impact(2.0, .5), t0, 1)
    if kind == "turn": put(whoosh_rev(.9), t0-.9+.3, .5); put(impact(3.0, .9), t0+.3); put(boom(2.5, 55, 26, 3, 1.5), t0+.3, .6); padchord([D/2, A/2, F, A], t0+.3, 5.0, 3.0)
    if kind == "reveal": put(impact(2.8, 1.0), t0); put(boom(3, 48, 24, 2.5, 1.8), t0, .8); put(pluck(207.65, 3.0, .3), t0+.05, .4)
# ---------- bed: drone ----------
tt = np.arange(N)/SR
dr = (np.sin(2*np.pi*55*tt)*.55+np.sin(2*np.pi*55.4*tt+1)*.4+np.sin(2*np.pi*82.4*tt)*.22*(0.6+0.4*np.sin(2*np.pi*.07*tt))+np.sin(2*np.pi*65.4*tt)*.16*(0.5+0.5*np.sin(2*np.pi*.045*tt+2)))
pad = lp(noise(TOTAL), 380, 2)*3.0; dr = dr*0.5 + pad*0.5
# drone envelope (scene based)
pts = [(0, .0), (.05, .9), (sc[3]-.5, .55), (sc[8], .8), (sc[9], .5), (sc[14], .35), (sc[20], .0), (sc[21]+.3, .45), (sc[23], .5), (sc[24]-.2, .15),
       (sc[24]+.4, .8), (sc[25], .7), (sc[27], .5), (sc[29]-.1, .25), (sc[30]+.5, .3), (sc[31]-.15, .3), (sc[31]+.2, 0.0), (sc[34]-.1, 0.0), (sc[34]+.1, .55), (sc[34]+1.6, .25), (CUT-.02, .2), (CUT, 0)]
pts = sorted(pts, key=lambda p: p[0])
buf += dr*env_pts(pts)*0.5
# hope pad on scenes 29-30 (soft major third, high), off at 31
t0, t1 = sc[29], sc[31]; d = t1-t0; t = T(d)
hp_ = (np.sin(2*np.pi*392*t)+.6*np.sin(2*np.pi*493.9*t)+.4*np.sin(2*np.pi*587.3*t))*np.minimum(t/1.2, 1)*np.minimum((d-t)/.2, 1)*0.06; put(hp_, t0)
# ---------- wind bed ----------
wb = wind(TOTAL, 1.0)
wpts = [(0, .0), (.1, .9), (sc[2], .5), (sc[3], .3), (sc[8], .2), (sc[14], .3), (sc[20]-.1, .9), (sc[20]+1.5, 1.0), (sc[21], .35), (sc[25], .7), (sc[27], .3), (sc[29], .12), (sc[31]-.1, .12), (sc[31]+.2, .35), (sc[32], .1), (sc[34], .0), (CUT, 0)]
wpts.append((CUT, 0)); buf += wb*env_pts(sorted(wpts))*0.55
# ---------- heartbeat ----------
def beats(a, b, bpm, g, ramp=False):
    t = a; k = 0
    while t < b:
        gg = g*(1+0.8*(t-a)/(b-a)) if ramp else g; put(heart(gg), t); t += 60/bpm*(1 - (0.25*(t-a)/(b-a) if ramp else 0)); k += 1
beats(sc[1]+.6, sc[2]+1.0, 54, .18)                      # hook: faint pulse
beats(sc[23]+.4, sc[24]+.1, 50, .35, True)               # building to the turn
beats(sc[24]+.4, sc[25]+1.0, 54, .6)                     # turn: heart
beats(sc[31]+.1, sc[32]-.4, 40, .0)                     # (none)
beats(sc[33], sc[34]-.1, 44, .35)                        # slow heart in the cave
base_before = buf.copy()

# ---------- v2 gentle bed: warm pad + lyre/harp (D Dorian, no drums), synthesised ----------
def harp(f, d=2.2, g=1.0):
    t = T(d); x = (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t/.5)+.12*np.sin(6*np.pi*f*t)*np.exp(-t/.25))
    return lp(x*np.exp(-t/0.9)*np.minimum(t/.006, 1), 3200, 1)*g*.5
def padchord(freqs, t0, d, g=1.0):
    t = T(d); x = np.zeros(len(t))
    for i, f in enumerate(freqs):
        for det in (-.15, .0, .15):
            x += np.sin(2*np.pi*(f+det)*t+i+det*7)*(1.0 if det == 0 else .6)
    x = lp(x, 900, 2)*(1+.12*np.sin(2*np.pi*.17*t))*np.minimum(t/2.0, 1)*np.minimum((d-t)/2.5, 1)*.05*g
    put(x, t0)
D, E_, F, G, A, B, C = 146.83, 164.81, 174.61, 196.0, 220.0, 246.94, 261.63
chords = [[D, A, F*2], [G/1.0, D*2, B], [C, G, E_*2], [D, A, F*2]]
c0 = sc[2]; k = 0
while c0 < sc[31]-.1:
    padchord(chords[k % 4], c0, 8.5, 1.0); c0 += 7.5; k += 1
padchord([D, A, F*2], sc[34], 7, .7)
# lyre/harp phrase (D Dorian) every ~2.4 s, slow, descending-leaning
PH = [[2, 4, 3, 1], [3, 1, 0, 1], [4, 3, 2, 0], [1, 2, 0, 0]]
SC = [293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33]
t0 = sc[3]+.3; n = 0
while t0 < sc[31]-.3:
    ph = PH[n % 4]
    for j, ix in enumerate(ph): put(harp(SC[ix], 2.4, 1.0), t0+j*.62)
    t0 += 4.3 if n % 2 == 0 else 5.2; n += 1
# bright short melody at dawn (scene 29-30): D major lift, then cut at 31
for j, f in enumerate([293.66, 369.99, 440.0, 587.33, 740.0, 587.33]): put(harp(f, 1.8, 1.2), sc[29]+.1+j*.38)
# gentle gain automation for the whole new layer is applied through a separate buffer

layer = buf-base_before; buf[:] = base_before
lpts = [(0, .0), (.5, .35), (sc[3]-.5, .35), (sc[3]+1.5, 1.0), (sc[9], .9), (sc[14]-.3, .9), (sc[14]+.5, .35), (sc[19], .25), (sc[20]-.3, .0), (sc[21]+.5, .0), (sc[22], .3), (sc[23]+1, .3), (sc[24]-.1, .0), (sc[24]+.2, .0), (sc[24]+1.5, .55), (sc[28], .45), (sc[29]-.1, 1.0), (sc[31]-.12, 1.0), (sc[31]-.02, .0), (sc[34]-.1, .0), (sc[34]+.5, .5), (sc[34]+3, .3), (CUT-.3, .0)]
buf += layer*env_pts(sorted(lpts))*1.6
# ---------- stingers ----------
stinger(sc[1]+0.0, "hook"); stinger(sc[8], "rule"); stinger(sc[24], "turn"); stinger(sc[34], "reveal")
# ---------- melody (same tune for flute and lyre) ----------
TUNE = [(0, 293.66, .35), (.4, 349.23, .35), (.8, 392.0, .35), (1.2, 349.23, .35), (1.6, 293.66, .6), (2.4, 261.63, .5)]  # D F G F D C
def tune(t0, inst, g, n=None, maxd=9):
    for dt, f, dd in TUNE[:n]:
        if dt > maxd: break
        if inst == "flute": put(aulos(f, dd+.1, 1), t0+dt, g)
        else: put(pluck(f, 1.4, .55), t0+dt*1.0, g)
# ---------- SFX by scene ----------
put(wind(2.0, 1)*.0, 0)
for i, dt in enumerate([.4, .9]): put(lp(noise(.25), 900, 1)*np.exp(-T(.25)/.05)*np.sin(2*np.pi*1.3*T(.25)+1), sc[1]+.5+dt*i*0, .0)
# creak (branch) scene 1
t = T(.9); cr = np.sin(2*np.pi*np.cumsum(180+60*np.sin(2*np.pi*7*t)*np.exp(-t/.5))/SR)*np.exp(-t/.35)*.12; cr += lp(noise(.9), 900, 1)*np.exp(-t/.3)*.05*0; put(cr, sc[1]+.7); put(cr, sc[1]+1.45, .7)
put(whoosh_rev(.6)*.35, sc[2]-.35)                       # crash-zoom
put(aulos(311.13, .25, 1)*np.exp(-T(.25)/.2)*.9 + lp(noise(.3), 3000, 1)[:int(.25*SR)]*.0, sc[3]+1.2, .55)   # missed flute note
put(lp(noise(.3), 4500, 1)[:int(.3*SR)]*np.exp(-T(.3)/.1)*.12, sc[3]+1.15)
put(ripple(1.8, 1), sc[4]+.9); put(drip(1.2, 1200), sc[4]+.8)  # flute falls in water
tune(sc[5]+.1, "flute", .35, 6)                           # Marsyas proud
put(pluck(587.33, 2.0, .2), sc[6]+.25, .35); put(pluck(880, 2.2, .1), sc[6]+.35, .15)   # Apollo glint/lyre
put(pluck(440, 1.5, .4), sc[9]+.1, .0)
put(whoosh_rev(.7)*.3, sc[10]-.3)
tune(sc[12], "flute", .4, 6); tune(sc[13], "lyre", .55, 6)
put(pluck(130.8, 3, .3), sc[14]+.4, .3)                   # muses silent: single low note
tune(sc[16], "lyre", .55, 6)                              # upside-down lyre, same tune
put(whoosh_rev(.5)*.3, sc[15]+1.2)
# flute stuck (scene 19): squeaks/air, then breath scene 20
t = T(.28); sq = np.sin(2*np.pi*np.cumsum(500+900*(t/.28)**2)/SR)*np.exp(-t/.12)*.14; put(sq, sc[19]+.35); put(sq*.8, sc[19]+.85); put(lp(noise(.5), 3000, 1)*np.exp(-T(.5)/.2)*.1, sc[19]+1.15)
put((lp(noise(1.4), 2500, 1)-lp(noise(1.4), 600, 1))*np.sin(np.pi*T(1.4)/1.4)*.22, sc[20]+.15)   # breath, no note
put(boom(1.5, 45, 28, 2, 1.0), sc[21]-.05, .5)           # Apollo does not blink
put(pluck(98, 3, .2), sc[22]+.1, .3)
for k in range(4): put(drip(.9, 1500+k*120), sc[27]+.4+k*.55)           # tears
put(flow(sc[30]-sc[28]+.4, 1)*.5, sc[28]-.2)              # stream grows
put(flow(sc[31]-sc[30], 1)*.3, sc[30]); 
for dt in [.2, .7, 1.1, 1.6]: put(chirp(1), sc[29]+dt, .6)  # dawn birds
for dt in [.5, 1.3]: put(drip(.6, 2200), sc[30]+dt)                    # dew
put(flow(ed[34]-sc[31], 1)*.18, sc[31])                    # cave water
for dt in [.6, 2.2, 3.8]: put(drip(1.0, 1300), sc[32]+dt*0.5)
put(drip(1.0, 1100), sc[33]+.3); put(ripple(1.6, 1), sc[34]+.5)
put(ripple(1.2, 1), sc[36]+.8, .8); put(drip(1.0, 1000), sc[36]+1.6)       # final drop
# ---------- hard cut + render ----------
mask = np.ones(N); i = int(CUT*SR); mask[i:] = 0; mask[i-int(.015*SR):i] = np.linspace(1, 0, int(.015*SR))
# keep post-cut drips/ripples (SFX after whisper) by rendering them separately: they are placed above and masked only for bed layers
music = buf.copy(); music[:] = music*mask
post = np.zeros(N)
def put_post(x, t, g=1): 
    i = int(t*SR); x = x[:N-i]; post[i:i+len(x)] += x*g
put_post(ripple(1.2, 1), sc[36]+.8, .5); put_post(drip(1.0, 1000), sc[36]+1.6, .6); put_post(flow(2.5, 1)*.1, sc[36]-.2, 1)
# whisper bed: only soft water drip under the whisper (no music)
put_post(drip(.6, 1500), WH+1.3, .4)
y = music+post
y = np.tanh(y*0.9)*0.9
pcm = (np.clip(y, -1, 1)*32767).astype(np.int16)
with wave.open(str(H/"music.wav"), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("music", round(N/SR, 2), "cut at", round(CUT, 2), "whisper", round(WH, 2))
