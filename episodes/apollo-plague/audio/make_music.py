#!/usr/bin/env python3
"""apollo-plague score + SFX (numpy/scipy, no samples) -> music.wav. Drone + waves + heartbeat (accelerating in escalation, sentences 12-16),
stingers #1 (hook, silver bow ring), #2 (crash on 2nd "heard"), #3 (reveal, very quiet); identical low "heard" note at sentences 11 and 19;
mice scratch, warm strings + paean in the ending. NO war drums. HARD MUSIC CUT at end of sentence 24, ~0.8 s silence, whisper.
Cues are anchored on units.json / words.json. Run: python3 make_music.py"""
import json, os, wave
import numpy as np
from scipy.signal import lfilter
H = os.path.dirname(os.path.abspath(__file__)); SR = 44100
rng = np.random.default_rng(11)
W = json.load(open(f"{H}/words.json")); U = {u["n"]: u for u in json.load(open(f"{H}/units.json"))}
TOTAL = U[26]["end"] + 1.2
def T(n): return np.arange(int(n*SR))/SR
def lp(x, fc, order=2):
    a = np.exp(-2*np.pi*fc/SR)
    for _ in range(order): x = lfilter([1-a], [1, -a], x)
    return x
def hp(x, fc): return x - lp(x, fc, 1)
def noise(d): return rng.standard_normal(int(d*SR))
buf = np.zeros(int(TOTAL*SR)+SR*4); t_all = np.arange(len(buf))/SR
def put(x, t, g=1.0):
    i = int(t*SR)
    if i < 0 or i >= len(buf): return
    x = x[:len(buf)-i]; buf[i:i+len(x)] += x*g
def wd(n, word, nth=0):
    c = [w for w in W if w["sent"] == n and w["word"].lower().strip(".,?!:'\"") == word.lower()]
    return c[nth]
def st(n): return U[n]["start"]
def en(n): return U[n]["end"]
# ---------- SFX ----------
def boom(d=1.4, f0=80, f1=34, k=6, dec=0.4):
    t = T(d); f = f1 + (f0-f1)*np.exp(-t*k); ph = 2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t/dec)*(1-np.exp(-t/0.004))
def impact(d=2.6):
    t = T(d); x = boom(d, 90, 28, 6, 0.5) + 0.7*lp(noise(d), 1800, 2)*np.exp(-t/0.3) + 0.3*np.sin(2*np.pi*140*t)*np.exp(-t/0.2)
    return np.tanh(x*1.6)*0.8
def tom(f=110, d=0.5): t = T(d); return (np.sin(2*np.pi*np.cumsum(f*(1+0.6*np.exp(-t*30)))/SR))*np.exp(-t/0.14)*0.9
def snare(d=0.3): t = T(d); return (hp(noise(d), 1500)*np.exp(-t/0.07)*0.8 + np.sin(2*np.pi*190*t)*np.exp(-t/0.06)*0.5)
def tick(f=2200, d=0.03): t = T(d); return (np.sin(2*np.pi*f*t) + 0.7*noise(d))*np.exp(-t/0.006)*0.5
def whoosh(d=0.9, f0=300, f1=4500, peak=0.5, rev=False):
    t = T(d); n = noise(d); out = np.zeros(len(t)); seg = 6
    for i in range(seg):
        a, b = int(i*len(t)/seg), int((i+1)*len(t)/seg); fc = f0*(f1/f0)**((i+.5)/seg)
        out[a:b] = (lp(n, fc*1.4, 2) - lp(n, fc*0.5, 2))[a:b]*(1.0+i*0.15)
    env = np.exp(-((t/d-peak)**2)/(2*0.18**2)); out = out*env*6
    return out[::-1] if rev else out
def charge(d=1.6, f0=180, f1=2600, g=1.0):
    t = T(d); f = f0*(f1/f0)**(t/d); ph = 2*np.pi*np.cumsum(f)/SR
    x = np.sin(ph) + 0.5*np.sin(2*ph) + 0.3*np.sin(3.01*ph)
    x *= (0.6+0.4*np.sin(2*np.pi*(8+14*t/d)*t)) * (t/d)**1.5
    fz = hp(noise(d), 3000)*(t/d)**2*0.7
    return (x*0.5 + fz)*np.minimum((d-t)/0.03, 1)*g
def fire_burst(d=1.2, f=1500):
    t = T(d); n = noise(d); x = lp(n, f, 2)*np.exp(-t/0.25)*3 + hp(n, 4000)*np.exp(-t/0.08)*0.8
    s = np.sin(2*np.pi*np.cumsum(900*np.exp(-t*5)+80)/SR)*np.exp(-t/0.3)
    return np.tanh((x + s + boom(d, 70, 30, 8, 0.4)*0.9)*1.3)*0.8
def beam_body(d, base=110, detune=0.0, g=1.0):
    t = T(d); ph = 2*np.pi*np.cumsum(base*(1+detune)+3*np.sin(2*np.pi*5*t))/SR
    x = sum(np.sin(h*ph)/h**0.5 for h in (1, 2, 3, 4, 5, 6, 7)) * (0.7+0.3*np.sin(2*np.pi*24*t))
    x = x*0.4 + hp(noise(d), 2500)*0.35*(0.6+0.4*np.sin(2*np.pi*17*t))
    return np.tanh(x*1.2)*np.minimum(t/0.08, 1)*np.minimum((d-t)/0.15, 1)*g
def thunder(d=2.2):
    t = T(d); n = lp(noise(d), 260, 2)*10; am = (0.5+0.5*np.sin(2*np.pi*3.1*t+1))**1.5
    return n*am*np.minimum(t/0.05, 1)*np.exp(-t/1.0)
def rumble(d, g=1.0):
    t = T(d); x = np.sin(2*np.pi*np.cumsum(34+5*np.sin(2*np.pi*0.9*t))/SR) + lp(noise(d), 120, 2)*14
    return x*(0.6+0.4*np.sin(2*np.pi*7*t))*np.minimum(t/0.6, 1)*np.minimum((d-t)/0.8, 1)*g
def hiss(d=1.0):
    t = T(d); n = hp(noise(d), 4500); return lp(n, 11000, 1)*(0.4+0.6*np.sin(np.pi*t/d)**2)*(0.75+0.25*np.sin(2*np.pi*14*t))*0.5
def padchord(freqs, d, g=1.0, bright=1.0):
    t = T(d); x = np.zeros(len(t))
    for f in freqs:
        for dt in (-0.004, 0.004):
            ph = 2*np.pi*f*(1+dt)*t; x += sum(np.sin(h*ph)/h for h in range(1, 6))*0.12*bright
    return x*np.minimum(t/(d*0.5), 1)*np.minimum((d-t)/(d*0.3), 1)*g

def heart(g=1.0):
    return boom(0.35, 62, 38, 14, 0.10)*g
def lubdub(t, g):
    put(heart(1.0), t, g); put(heart(0.7), t+0.19, g*0.7)
def swell(freqs, d, g=1.0): return padchord(freqs, d, g, 0.8)

# ---------- new voices ----------
def bow_ring(d=3.2, f=740, g=1.0):                 # silver bow string: inharmonic metal partials, slow shimmer decay
    t = T(d); x = np.zeros(len(t))
    for r, a, dec in ((1, 1, 1.6), (2.76, .6, 1.1), (5.4, .45, .8), (8.93, .3, .5), (13.3, .18, .3)):
        x += a*np.sin(2*np.pi*f*r*t*(1+0.0015*np.sin(2*np.pi*5.5*t)))*np.exp(-t/dec)
    x += hp(noise(d), 5000)*np.exp(-t/0.05)*0.5
    return x*np.minimum(t/0.003, 1)*0.5*g
def bow_fade(d=3.0, f=740):                         # string ringing down to nothing (scene 45)
    t = T(d); x = sum(np.sin(2*np.pi*f*r*t)*a for r, a in ((1, 1), (2.76, .5), (5.4, .3)))
    return x*np.exp(-t/0.9)*np.minimum((d-t)/0.2, 1)*0.4
def heard_note(g=1.0):                              # SAME note both times (sentences 11 and 19): D2 + fifth, long decay
    t = T(3.2); x = np.sin(2*np.pi*73.42*t) + 0.5*np.sin(2*np.pi*110.0*t) + 0.3*np.sin(2*np.pi*146.8*t)
    return x*np.exp(-t/1.5)*np.minimum(t/0.02, 1)*0.9*g
def scratch(d=0.5, seed=0):                         # mouse claws: tiny rapid high-passed bursts
    r = np.random.default_rng(seed); t = T(d); x = np.zeros(len(t)); u = 0.0
    while u < d - 0.03:
        i = int(u*SR); n = int(r.uniform(0.008, 0.02)*SR); x[i:i+n] += hp(r.standard_normal(n), 2500)*np.hanning(n)*r.uniform(.4, 1)
        u += r.uniform(0.03, 0.09)
    return x*1.3
def wave_bed(g_env):                                # sea: slow swells of filtered noise
    n = noise(len(t_all)/SR + 1e-6); sw = (0.5+0.5*np.sin(2*np.pi*0.105*t_all+1.3))**1.6
    return (lp(n, 420, 2)*14*sw + hp(lp(n, 3000, 1), 1200)*5*sw**2)*g_env
def strings(freqs, d, g=1.0):                       # soft warm saw pad, slow attack
    t = T(d); x = np.zeros(len(t))
    for f in freqs:
        for dt in (-0.006, 0.0, 0.006):
            ph = 2*np.pi*f*(1+dt)*t + 0.4*np.sin(2*np.pi*5.2*t)/ (f/100)
            x += sum(np.sin(h*ph)/h**1.3 for h in range(1, 9))*0.1
    x = lp(x, 2600, 1)
    return x*np.minimum(t/(d*0.35), 1)*np.minimum((d-t)/(d*0.25), 1)*g
def paean_note(f, d, g=1.0):                        # choir-ish "ah": 3 detuned voices, vibrato, formants ~700/1100 Hz
    t = T(d); x = np.zeros(len(t))
    for dt in (-0.01, 0.0, 0.012):
        ph = 2*np.pi*np.cumsum(f*(1+dt)*(1+0.006*np.sin(2*np.pi*5.4*t)))/SR
        for h in range(1, 20):
            fh = f*h; form = np.exp(-((fh-700)/260)**2) + 0.7*np.exp(-((fh-1100)/320)**2) + 0.15
            x += np.sin(h*ph)/h**0.8*form
    return x*0.07*np.minimum(t/0.08, 1)*np.minimum((d-t)/0.12, 1)*g
# ---------- anchors ----------
t_cut = en(24)                                       # HARD CUT: end of sentence 24
t_wh = st(25); t_wh_end = en(25)
t_plague = wd(4, "plague")["start"]; t_mouse = wd(5, "Mouse-lord")["start"]
t_heard1 = wd(11, "heard")["start"]; t_heard2 = wd(19, "heard")["start"]; t_rang = wd(12, "rang")["start"]
t_silent = wd(20, "silent")["start"]; t_paid = wd(21, "paid")["start"]; t_tears = wd(9, "tears")["end"]
t_mice = wd(15, "mice")["start"]
# ---------- bed: drone + heartbeat levels ----------
fm = 46 + 2*np.sin(2*np.pi*0.04*t_all) - 3*np.clip((t_all-t_plague)/1.5, 0, 1)*(t_all < t_paid) # drone steps down a notch at "plague"
fm = np.where(t_all > t_paid, 46, fm)
drone = np.sin(2*np.pi*np.cumsum(fm)/SR)*0.5 + 0.3*np.sin(2*np.pi*np.cumsum(fm*1.5*(1+0.003*np.sin(2*np.pi*0.09*t_all)))/SR) + 0.2*np.sin(2*np.pi*np.cumsum(fm*0.5)/SR)
shim = 0.1*np.sin(2*np.pi*np.cumsum(fm*2.378)/SR)*(0.5+0.5*np.sin(2*np.pi*0.07*t_all))
wind = lp(noise(len(t_all)/SR+1e-6), 700, 2)*9*(0.5+0.5*np.sin(2*np.pi*0.11*t_all+2))**1.7
K = [0, 3.4, st(4), t_plague, st(6), t_heard1, st(12), st(16), en(16), st(17), t_heard2-0.3, t_heard2, t_silent, t_paid, t_paid+1.5, st(22)-0.4, t_cut-0.001, t_cut, TOTAL]
V = [.55, .5, .5, .5, .5, .55, .6, .85, .9, .35, .35, .8, .15, .05, .12, .0, .0, 0, 0]
lvl = np.interp(t_all, K, V)
# warm strings replace the drone in the false peace (22-24)
buf += (drone*0.5 + shim + wind*0.25)*lvl
# waves: shore scenes (2-3, 8-9, 17-19) and the dawn shore (22-24, cut with the music)
g_w = np.interp(t_all, [0, st(2)-0.3, st(2)+0.8, en(3), en(3)+0.8, st(8)-0.3, st(8)+0.5, en(9)+0.5, en(9)+1.5, st(17)-0.3, st(17)+0.8, t_heard2-0.2, t_heard2+0.3, st(22)-0.3, st(22)+0.6, t_cut-0.001, t_cut, TOTAL],
                [0, 0, .6, .5, 0.15, 0.15, .7, .7, 0.2, 0.2, .6, .6, 0.1, 0.1, .5, .5, 0, 0])
buf += wave_bed(g_w)*0.05
# ---------- stinger #1: hook ----------
put(impact(), 0.0, 0.85); put(rumble(2.6), 0.0, 0.4); put(bow_ring(3.4, 740), 0.9, 0.85)    # silver bow rings on the pull (scene 2)
put(bow_ring(2.6, 1110), 0.02, 0.5); put(tick(3200, 0.03), 0.9, 0.5)
put(whoosh(0.5, 300, 4000, 0.8), 1.0, 0.45); put(boom(0.9, 70, 30), 2.3, 0.7)
# ---------- slow heartbeat throughout; accelerates in escalation (sentences 12-16) ----------
bp = lambda t: float(np.interp(t, [3.4, st(12), t_rang+2, st(14), st(15), st(16), en(16), st(17), t_heard2-0.5], [44, 50, 62, 84, 104, 126, 136, 56, 44]))
th = 4.0
while th < t_cut - 0.4:
    g = float(np.interp(th, [4, st(12), st(14), st(16), en(16), st(17), t_heard2-0.5, t_silent], [0.2, 0.3, 0.5, 0.8, 1.0, 0.3, 0.25, 0.2]))
    if not (t_heard2 - 0.1 < th < t_silent + 0.1) and not (t_paid-0.1 < th < st(22)-0.4 + 0.1): lubdub(th, g)
    th += 60/bp(th)
# ---------- story cues ----------
put(whoosh(0.9, 300, 2500, 0.5), 3.1, 0.3); put(boom(1.0, 60, 30), 3.3, 0.35)                # into "Legend says"
put(swell([73.4, 110.0, 146.8], en(3)-st(3), 0.5), st(3), 0.4)
put(boom(1.4, 56, 26), t_plague, 0.6); put(rumble(2.5, 0.7), t_plague, 0.4); put(hiss(1.6), t_plague+0.3, 0.3)
for k, off in enumerate((0.0, 0.45, 0.8)): put(scratch(0.4, 20+k), t_mouse + off, 0.5)         # mouse claws
put(scratch(0.6, 30), en(5)+0.0, 0.45)
put(tick(900, 0.05), t_tears + 0.12, 0.6); put(boom(0.25, 110, 70, 20, 0.05), t_tears + 0.12, 0.3)  # tear drops, then 0.2 s hush
hush = (t_all > t_tears+0.17) & (t_all < t_tears+0.4); buf[hush] *= 0.15
put(swell([55.0, 82.4, 110.0], en(10)-st(10)+1.0, 0.7), st(10)-0.1, 0.5); put(rumble(en(10)-st(10), 0.7), st(10), 0.4)   # "owe the god arrows"
put(heard_note(1.0), t_heard1 - 0.03, 0.95)                                                # low note "heard" #1
put(whoosh(1.6, 150, 1600, 0.65), t_heard1 + 0.3, 0.4)                                      # came down like night
put(stinger := bow_ring(1.8, 555), t_rang - 0.05, 0.9); put(boom(0.5, 80, 40), t_rang - 0.05, 0.5); put(tick(3400, 0.02), t_rang-0.05, 0.4)   # silver bow rang
for j, tt in enumerate((st(13)+0.4, st(14)+0.2, st(14)+1.0)): put(bow_ring(0.9, 740*(1+0.06*j)), tt, 0.14)
# escalation: whooshes at cuts, plague hiss, pyres crackle, sub throb at "nine"
put(hiss(2.0), st(14), 0.3)
put(whoosh(0.5, 300, 3500, 0.5), st(15)-0.1, 0.35)
for tt in np.sort(rng.uniform(st(16), en(16), 40)): put(tick(float(rng.uniform(1800, 4200)), 0.012), tt, float(rng.uniform(0.1, 0.25)))
put(charge(en(16)-st(16)+0.2, 90, 900, 0.7), st(16), 0.45)
put(whoosh(0.8, 200, 2500, 0.6), en(16)-0.5, 0.5); put(boom(1.2, 50, 24), en(16), 0.7); put(rumble(1.4, 0.8), en(16)-0.2, 0.5)   # shadow covers the camp
# ---------- turn ----------
put(swell([146.8, 174.6, 220.0], en(17)-st(17)+0.3, 0.7), st(17), 0.25)                     # sparse, grudging
put(whoosh(1.2, 150, 2500, 0.8, rev=True), t_heard2 - 1.2, 0.55)                            # inhale before the crash
put(heard_note(1.0), t_heard2 - 0.03, 0.95)                                                # SAME low note as #1
td = T(3.6); drop = np.sin(2*np.pi*np.cumsum(95*np.exp(-td/0.9)+26)/SR)*np.minimum(td/0.04, 1)*np.exp(-td/1.8)
put(impact(3.0), t_heard2 - 0.02, 1.0); put(drop, t_heard2 - 0.02, 1.4); put(bow_ring(2.4, 740), t_heard2 + 0.02, 0.6)   # stinger #2
t_bn = wd(20, "silent")["start"]
put(bow_fade(2.6), t_bn - 0.1, 0.55); put(boom(1.0, 55, 26), t_silent, 0.35)                # bow rings down, goes silent
put(tick(1100, 0.05), wd(21, "tears")["start"] if False else en(20)+0.5, 0.0)
put(strings([146.8, 220.0], 3.0, 0.5), en(20)+0.2, 0.25)                                    # relief, thin
# ---------- false peace (22-24): warm strings + paean + waves ----------
t0 = st(22); d_p = t_cut - t0
put(strings([146.8, 185.0, 220.0, 293.7], d_p + 0.1, 1.0), t0 - 0.2, 0.5)                   # D major, dawn
put(strings([73.4, 110.0], d_p, 1.0), t0, 0.3)
melody = [(293.7, 1.5), (329.6, 0.75), (370.0, 0.75), (440.0, 1.5), (370.0, 0.75), (329.6, 0.75), (293.7, 2.0), (329.6, 1.0), (370.0, 1.0), (440.0, 2.0), (493.9, 1.0), (440.0, 1.0)]
tp = t0 + 0.2
for f, d in melody*2:
    if tp + d > t_cut: break
    put(paean_note(f, d*0.95, 1.0), tp, 0.55); put(paean_note(f/2, d*0.95, 1.0), tp, 0.25); tp += d
for tt in np.sort(rng.uniform(t0, st(24), 8)): put(scratch(0.2, int(tt*7)), tt, 0.0)
# ---------- HARD CUT, silence, then reveal ----------
buf[int(t_cut*SR):] = 0
# stinger #3 (very quiet): cold bow glint + sub at first frame of scene 54, whisper stays clear
put(bow_ring(2.2, 1480, 1.0), t_wh - 0.04, 0.10); put(boom(1.6, 48, 26, 5, 0.9), t_wh - 0.04, 0.18)
# CTA: nothing but one heartbeat, then quiet
put(heart(1.0), en(26) - 0.35, 0.9)
out = buf[:int(TOTAL*SR)]
out[-int(0.4*SR):] *= np.linspace(1, 0, int(0.4*SR))
pk = np.max(np.abs(out)); out = np.tanh(out/pk*1.4)/np.tanh(1.4)*0.9
x = np.clip(np.stack([out, out], 1), -1, 1)
with wave.open(f"{H}/music.wav", "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x*32767).astype("<i2").tobytes())
cues = dict(stinger1_hook=0.0, plague_drone_down=round(t_plague, 2), mouse_scratch=round(t_mouse, 2), tear=round(t_tears+.12, 2), heard_note_1=round(t_heard1, 2), bow_rang=round(t_rang, 2),
            heart_accel=[round(st(12), 2), round(en(16), 2)], stinger2_crash=round(t_heard2, 2), heard_note_2=round(t_heard2, 2), bow_silent=round(t_silent, 2),
            strings_paean=[round(t0, 2), round(t_cut, 2)], music_cut=round(t_cut, 2), whisper=round(t_wh, 2), stinger3=round(t_wh-0.04, 2), final_heartbeat=round(en(26)-0.35, 2))
print("music.wav", round(len(out)/SR, 2)); print(json.dumps(cues)); json.dump(cues, open(f"{H}/cues.json", "w"), indent=1)
