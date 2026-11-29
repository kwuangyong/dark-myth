#!/usr/bin/env python3
"""glamr score: cold drone + snow wind + heartbeat, stingers at hook (0 s), turn (44.0 s), reveal (whisper-0.45 s); hard cut before the whisper. No war drums."""
import json, os, wave
import numpy as np
from scipy.signal import lfilter
H = os.path.dirname(os.path.abspath(__file__)); SR = 44100; rng = np.random.default_rng(7)
S = json.load(open(f"{H}/sections.json")); W = json.load(open(f"{H}/words.json")); TOTAL = S["duration"] + 1.5
def T(n): return np.arange(int(n*SR))/SR
def lp(x, fc, order=2):
    a = np.exp(-2*np.pi*fc/SR)
    for _ in range(order): x = lfilter([1-a], [1, -a], x)
    return x
def hp(x, fc): return x - lp(x, fc, 1)
def noise(d): return rng.standard_normal(int(d*SR))
buf = np.zeros(int(TOTAL*SR)+SR*4); ta = np.arange(len(buf))/SR
def put(x, t, g=1.0):
    i = int(t*SR)
    if i < 0 or i >= len(buf): return
    x = x[:len(buf)-i]; buf[i:i+len(x)] += x*g
def sent(p): return [s for s in S["sentences"] if s["text"].startswith(p)][0]
def fw(word, after=0.0):
    return [w for w in W if w["word"].lower().strip(".,?!:'\"") == word.lower() and w["start"] >= after][0]
def boom(d=1.4, f0=80, f1=32, k=6, dec=0.4):
    t = T(d); f = f1+(f0-f1)*np.exp(-t*k); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/dec)*(1-np.exp(-t/0.004))
def impact(d=2.6):
    t = T(d); x = boom(d, 85, 26, 6, 0.6)+0.5*lp(noise(d), 1400, 2)*np.exp(-t/0.35)+0.25*np.sin(2*np.pi*np.cumsum(220*np.exp(-t*1.5)+110)/SR)*np.exp(-t/0.5)
    return np.tanh(x*1.5)*0.8
def whoosh(d=0.9, f0=300, f1=4000, peak=0.5, rev=False):
    t = T(d); n = noise(d); out = np.zeros(len(t)); seg = 6
    for i in range(seg):
        a, b = int(i*len(t)/seg), int((i+1)*len(t)/seg); fc = f0*(f1/f0)**((i+.5)/seg); out[a:b] = (lp(n, fc*1.4, 2)-lp(n, fc*0.5, 2))[a:b]*(1+i*0.15)
    out = out*np.exp(-((t/d-peak)**2)/(2*0.18**2))*6; return out[::-1] if rev else out
def heart(g=1.0):  # lub-dub
    a = boom(0.35, 70, 38, 14, 0.09); b = boom(0.35, 62, 34, 14, 0.08); x = np.zeros(int(0.7*SR)); x[:len(a)] += a; j = int(0.22*SR); x[j:j+len(b)] += b*0.7; return x*g
def wind(d, g=1.0):
    n = noise(d); t = T(d); x = (lp(n, 900, 2)-lp(n, 180, 2))*(0.5+0.5*np.sin(2*np.pi*0.17*t+1))**1.3*8 + hp(lp(n, 3500, 1), 1500)*0.8*(0.5+0.5*np.sin(2*np.pi*0.31*t))
    return x*g
def glass(f, d, g=1.0):   # cold shimmer: close-detuned sines
    t = T(d); x = sum(np.sin(2*np.pi*f*(1+dt)*t) for dt in (-0.006, 0, 0.007))*0.15
    return x*np.minimum(t/(d*0.4), 1)*np.minimum((d-t)/(d*0.4), 1)*g
def rumble(d, g=1.0):
    t = T(d); x = np.sin(2*np.pi*np.cumsum(32+4*np.sin(2*np.pi*0.7*t))/SR)+lp(noise(d), 110, 2)*12
    return x*np.minimum(t/0.5, 1)*np.minimum((d-t)/0.7, 1)*g
t_cut = sent("But the fire")["end"]+0.12; t_wh = sent("I am still")["start"]; t_rev = round(t_wh-0.45, 2)
# key times
t_rise = 17.2; t_door = 35.2; t_grab = 36.4; t_out = 40.0; t_cloud = 41.4; t_hold = 42.8; t_turn = [w for w in W if w["word"].lower().strip(".,?!") == "eyes" and 42 < w["start"] < 46][0]["start"]; t_drain = 45.2; t_curse = 48.4; t_sword = 52.8; t_pyre = 55.0; t_calm = 57.2; t_dim = 60.4
# ---- bed: cold drone (D1 + minor second shimmer) ----
fm = 36.7+0.8*np.sin(2*np.pi*0.04*ta)
drone = np.sin(2*np.pi*np.cumsum(fm)/SR)*0.5+0.3*np.sin(2*np.pi*np.cumsum(fm*2*(1+0.003*np.sin(2*np.pi*0.09*ta)))/SR)+0.18*np.sin(2*np.pi*np.cumsum(fm*3.17)/SR)
dlv = np.interp(ta, [0, 4.8, t_rise, t_door, t_hold-0.3, t_hold, t_turn, t_turn+2, t_curse, t_pyre, t_calm, t_dim, t_cut, t_cut+0.02, TOTAL],
                    [0.7, 0.45, 0.6, 0.8, 0.9, 0.1, 0.9, 0.6, 0.7, 0.5, 0.3, 0.3, 0.45, 0, 0])
buf += drone*0.5*dlv
# ---- snow wind (gap in 41.4-42.8: "gio tat") ----
wl = np.interp(ta, [0, 1, 4.8, 17, 35, t_out, t_cloud, t_cloud+0.4, t_hold, t_turn, t_turn+1.5, t_curse, t_pyre, t_calm, t_dim, t_cut, t_cut+0.02, 64.2, 65, TOTAL],
                   [0.9, 0.5, 0.7, 0.55, 0.45, 0.9, 0.8, 0.05, 0.0, 0.2, 0.5, 0.45, 0.6, 0.3, 0.25, 0.3, 0, 0, 0.3, 0.2])
buf += wind(len(ta)/SR)*wl*0.45
# ---- cold glass pad on key reveals ----
for t0, f, d, g in [(11.2, 392, 4, 0.5), (15.2, 466, 3, 0.4), (t_curse, 311, 5, 0.6), (t_pyre, 233, 5, 0.4), (t_calm, 294, 3.4, 0.35)]: put(glass(f, d), t0, g)
# ---- heartbeat: starts at 4.8, quickens toward the turn ----
t = 4.8
while t < t_cut-0.1:
    if t_cloud <= t < t_turn-0.2: t += 0.4; continue          # silence of held breath
    if t_calm+0.2 < t < t_dim-0.2: bpm = 52
    else: bpm = float(np.interp(t, [4.8, 24.8, 40, 48, 57.2], [54, 60, 80, 66, 54]))
    gh = float(np.interp(t, [4.8, 24.8, 40, 48], [0.35, 0.5, 0.8, 0.55])); put(heart(), t, gh); t += 60/bpm
# slow dying heart in the last beats before the cut
# ---- hook stinger 0 s ----
put(impact(3.0), 0.0, 0.95); put(whoosh(1.2, 400, 5000, 0.8), 0.0, 0.7); put(rumble(3.5), 0.0, 0.5)
put(whoosh(0.5, 600, 3000, 0.7), 1.5, 0.5); put(boom(0.7, 70, 35), 1.5, 0.5); put(boom(0.7, 70, 35), 3.0, 0.45)
# ---- story cues ----
put(boom(1.2, 80, 30), 9.0, 0.35); put(glass(880, 1.2, 0.8), 15.2, 0.5); put(boom(0.8, 70, 30), 15.2, 0.5)      # eye opens
put(rumble(3.2, 0.8), t_rise-0.1, 0.6); put(whoosh(1.8, 150, 1500, 0.7, rev=True), t_rise-1.0, 0.4)         # rises
for j in range(4): put(boom(0.4, 90, 45, 14, 0.12), 19.6+j*0.5, 0.55)                                          # heels on roof
put(boom(0.9, 70, 35), 23.2, 0.4)
put(boom(1.2, 70, 30), 26.4, 0.4)
put(impact(), t_door-0.2, 0.6); put(whoosh(0.6, 300, 2500), t_door+0.1, 0.4)                                      # door
put(impact(), t_grab, 0.8); put(whoosh(0.5, 400, 3500, 0.5), t_grab-0.05, 0.6)
for tt in (37.0, 37.9, 38.9): put(boom(0.5, 90, 40, 12, 0.14), tt, 0.5)
put(whoosh(0.9, 200, 3000, 0.7), 38.8, 0.7)                                                                      # pushed out
# ---- turning point: cloud, sub drop at hold, stinger at crash-zoom 44.0 ----
put(whoosh(1.4, 3000, 250, 0.7), t_cloud-0.2, 0.4)
td = T(3.0); put(np.sin(2*np.pi*np.cumsum(70*np.exp(-td/0.8)+26)/SR)*np.exp(-td/1.5)*np.minimum(td/0.05, 1), t_hold, 1.2)
put(whoosh(1.2, 300, 6000, 0.9, rev=True), t_turn-1.0, 0.7)
put(impact(3.8), t_turn, 1.0); put(glass(1175, 3, 0.9), t_turn, 0.5); put(rumble(3.0), t_turn, 0.6)
put(boom(1.4, 60, 24), t_drain+0.5, 0.6)                                                                         # strength drains
put(whoosh(1.5, 2500, 200, 0.5), t_drain+0.3, 0.4)
# ---- price ----
put(whoosh(1.0, 3000, 400, 0.6), t_curse-0.2, 0.3); put(boom(1.0, 55, 28), t_curse, 0.5)
put(whoosh(0.7, 2000, 7000, 0.6), t_sword-0.05, 0.8); put(impact(2.0), t_sword+0.35, 0.7)                         # blade flash, cut
put(rumble(4.0, 0.8), t_pyre, 0.5)
# ---- cut + reveal ----
buf[int(t_cut*SR):] = 0
put(np.sin(2*np.pi*np.cumsum(55*np.exp(-T(0.5)/0.12)+40)/SR)*np.exp(-T(0.5)/0.18)*0.9, t_rev, 0.55)             # soft sub 'eyes open'
put(glass(1397, 0.45, 0.6), t_rev, 0.2)
buf[int((t_wh-0.05)*SR):int((t_wh+1.9)*SR)] *= 0                                                                  # keep whisper dry
put(wind(2.5, 1.0), 64.3, 0.12)
out = buf[:int(TOTAL*SR)]; out[-int(0.05*SR):] *= np.linspace(1, 0, int(0.05*SR))
out = np.tanh(out/np.max(np.abs(out))*1.4)/np.tanh(1.4)*0.9
x = np.clip(np.stack([out, out], 1), -1, 1)
with wave.open(f"{H}/music.wav", "wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x*32767).astype("<i2").tobytes())
json.dump(dict(hook=0.0, turn=t_turn, reveal=t_rev, cut=round(t_cut, 2), whisper=t_wh), open(f"{H}/cues.json", "w"), indent=1)
print("music.wav", round(len(out)/SR, 2), "cut", round(t_cut, 2), "whisper", t_wh)
