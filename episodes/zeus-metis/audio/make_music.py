#!/usr/bin/env python3
"""zeus-metis score + SFX (numpy/scipy, no samples) -> music.wav, cues.json.
Ancient bass-lyre drone (plucked, sparse) + storm wind + distant thunder; heartbeat accelerating from the warning to the hammer (metal clang riding the beat);
stingers: hook 0.0 / crash (ceramic crack + sub drop) / eye open; thin drone-only pause before the crash; HARD music cut before "But the wine"; NO war drums.
All cues anchored on sections.json marks (from real voice timing). Run: python3 make_music.py"""
import json, os, wave
import numpy as np
from scipy.signal import lfilter
H = os.path.dirname(os.path.abspath(__file__)); SR = 44100
rng = np.random.default_rng(11)
W = json.load(open(f"{H}/words.json")); S = json.load(open(f"{H}/sections.json")); M = S["marks"]
TOTAL = S["duration"] + 1.0
def T(n): return np.arange(int(n*SR))/SR
def lp(x, fc, order=2):
    a = np.exp(-2*np.pi*fc/SR)
    for _ in range(order): x = lfilter([1-a], [1, -a], x)
    return x
def hp(x, fc): return x - lp(x, fc, 1)
def noise(d): return lp(rng.standard_normal(int(d*SR)), 4500, 2)*2.2   # warm: every noise layer band-limited (no white hiss)
buf = np.zeros(int(TOTAL*SR)+SR*4); t_all = np.arange(len(buf))/SR
def put(x, t, g=1.0):
    i = int(t*SR)
    if i < 0 or i >= len(buf): return
    x = x[:len(buf)-i].copy(); nf = min(int(0.012*SR), len(x)//2); x[:nf] *= np.linspace(0, 1, nf); x[len(x)-nf:] *= np.linspace(1, 0, nf)   # >=12 ms fades: no clicks
    buf[i:i+len(x)] += x*g
def sent(p, n=0): return [s for s in S["sentences"] if s["text"].startswith(p)][n]
def fw(word, after=0.0): return [w for w in W if w["word"].lower().strip(".,?!:'\"") == word.lower() and w["start"] >= after][0]
sm = lambda xs, ys: np.interp(t_all, xs, ys)
# ---------- SFX ----------
def boom(d=1.4, f0=80, f1=34, k=6, dec=0.4):
    t = T(d); f = f1 + (f0-f1)*np.exp(-t*k); ph = 2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t/dec)*(1-np.exp(-t/0.004))
def subdrop(d=3.0): t = T(d); f = 70*np.exp(-t*0.9)+22; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/1.4)*(1-np.exp(-t/0.01))
def impact(d=2.6):
    t = T(d); x = boom(d, 90, 28, 6, 0.5) + 0.7*lp(noise(d), 1800, 2)*np.exp(-t/0.3) + 0.3*np.sin(2*np.pi*140*t)*np.exp(-t/0.2)
    return x*0.55
def thunder(d=4.0, g=1.0):
    t = T(d); n = lp(noise(d), 160, 2)*9; roll = (0.55+0.45*np.sin(2*np.pi*3.3*t+rng.uniform(0, 6)))**1.5
    return n*roll*np.minimum(t/0.25, 1)*np.exp(-t/1.6)*g
def lightning(d=1.2):   # crack + sizzle
    t = T(d); c = hp(noise(d), 2500)*np.exp(-t/0.05)*0.8 + hp(noise(d), 800)*np.exp(-t/0.35)*0.2*(0.6+0.4*np.sin(2*np.pi*90*t))
    return c*0.7 + thunder(d, 0.5)*np.exp(-t/0.6)
def crackle(d=1.0, dens=60):
    x = np.zeros(int(d*SR))
    for tt in rng.uniform(0, d, int(d*dens)):
        i = int(tt*SR); n = int(rng.uniform(0.001, 0.004)*SR); x[i:i+n] += rng.standard_normal(min(n, len(x)-i))*rng.uniform(0.3, 1)
    return lp(hp(x, 1500), 5000, 1)*0.6
def ceramic_crack(d=0.9, g=1.0):   # glaze snaps: a few sharp ticks with ringing high pings, fine crazing after
    t = T(d); x = np.zeros(len(t))
    for c, f, a in ((0.0, 3300, 1.0), (0.05, 4100, 0.8), (0.11, 2700, 0.6), (0.2, 5200, 0.5), (0.32, 3700, 0.35)):
        i = int(c*SR); n = len(t)-i; tt = np.arange(n)/SR
        x[i:] += (np.sin(2*np.pi*f*tt) + 0.5*np.sin(2*np.pi*f*2.41*tt))*np.exp(-tt/0.035)*a*0.5 + lp(hp(rng.standard_normal(n), 3000), 6000, 1)*np.exp(-tt/0.012)*a*0.6
    x += crackle(d, 40)*np.exp(-t/0.4)*0.6
    return x*0.8*g
def clang(f=830, d=1.2, g=1.0):    # struck metal: inharmonic partials (anvil / hammer in the skull)
    t = T(d); x = sum(np.sin(2*np.pi*f*r*t)*np.exp(-t/(0.5/r**0.6))*a for r, a in ((1, 1), (2.76, .7), (5.4, .5), (8.93, .3)))
    return x*0.35*(1-np.exp(-t/0.0015))*g + hp(noise(d), 2500)*np.exp(-t/0.01)*0.08*g
def cupclink(d=1.2): t = T(d); return (np.sin(2*np.pi*2350*t)*np.exp(-t/0.25) + 0.6*np.sin(2*np.pi*3610*t)*np.exp(-t/0.18) + 0.4*np.sin(2*np.pi*5300*t)*np.exp(-t/0.1))*0.35
def cuproll(d=1.6):   # silver cup rolling on marble, slowing, wobble ring at the end
    t = T(d); rate = 18*np.exp(-t*0.9)+3; ph = np.cumsum(rate)/SR*2*np.pi
    x = lp(noise(d), 1600, 1)*(0.5+0.5*np.sin(ph))**2*np.exp(-t/1.2)*3
    end = np.exp(-((t-d*0.82)/0.18)**2)*0; ring = np.sin(2*np.pi*2100*t)*(0.5+0.5*np.sin(2*np.pi*(14*np.exp(-(t/d)*3))*t))*np.exp(-t/0.7)*0.12*(t > 0.15)
    return (x + ring)*np.minimum(t/0.05, 1)*np.minimum((d-t)/0.3, 1)
def wine_ripple(d=1.6, rate=1.2):   # water drops in a vessel, concentric: soft sine blips + low thump = heartbeat in the wine
    t = T(d); x = np.zeros(len(t)); u = 0.0
    while u < d - 0.3:
        i = int(u*SR); n = min(int(0.35*SR), len(x)-i); tt = np.arange(n)/SR; x[i:i+n] += np.sin(2*np.pi*(520+120*np.exp(-tt*20))*tt)*np.exp(-tt/0.09)*0.5 + boom(0.35, 60, 40, 14, 0.1)[:n]*0.9; u += 1/rate
    return lp(x, 2500, 1)
def whoosh(d=0.6, f0=300, f1=4000, g=1.0, rev=False):
    t = T(d); n = noise(d); y = np.zeros(len(t)); fs = np.geomspace(f0, f1, 24); seg = len(t)//24
    for j, f in enumerate(fs): y[j*seg:(j+1)*seg] = (lp(n, f*1.3, 1)-lp(n, f*0.7, 1))[j*seg:(j+1)*seg]
    env = np.sin(np.pi*np.minimum(t/d, 1))**2; y = y*env*g*2.2
    return y[::-1] if rev else y
def rumble(d, g=1.0):
    t = T(d); x = np.sin(2*np.pi*np.cumsum(34+5*np.sin(2*np.pi*0.9*t))/SR) + lp(noise(d), 120, 2)*14
    return x*(0.6+0.4*np.sin(2*np.pi*7*t))*np.minimum(t/0.6, 1)*np.minimum((d-t)/0.8, 1)*g
def heart(g=1.0): return boom(0.35, 62, 38, 14, 0.10)*g
def lubdub(t, g): put(heart(1.0), t, g); put(heart(0.7), t+0.19, g*0.7)
def pluck(f, d=3.0, g=1.0, bright=0.5):   # Karplus-Strong lyre/bass-lyre string
    n = int(SR/f); y = np.zeros(int(d*SR)); y[:n] = rng.uniform(-1, 1, n)*np.hanning(n)**0.3
    c = bright*0.5+0.4
    for i in range(n, len(y)): y[i] = (y[i-n] + y[i-n-1 if i-n-1 >= 0 else 0])*0.5*(0.9985 if i-n-1 >= 0 else 0)
    return lp(y, 2500+bright*2000, 1)*g
def padchord(freqs, d, g=1.0, bright=1.0):
    t = T(d); x = np.zeros(len(t))
    for f in freqs:
        for dt in (-0.004, 0.004):
            ph = 2*np.pi*f*(1+dt)*t; x += sum(np.sin(h*ph)/h for h in range(1, 6))*0.12*bright
    return x*np.minimum(t/(d*0.5), 1)*np.minimum((d-t)/(d*0.3), 1)*g
# ---------- anchors ----------
t_cronus, t_apol, t_marry, t_warn, t_swal = M["cronus"], M["apollodorus"], M["married"], M["warned"], M["swallow_her"]
t_wrote, t_father, t_dared, t_ham = M["hesiod_wrote"], M["father"], M["dared"], M["hammer"]
t_hend, t_crash, t_ath, t_son, t_feast, t_wine, t_cut = M["hatchet_end"], M["crash"], M["athena"], M["son"], M["feast"], M["wine"], M["music_cut"]
t_src, t_eye, t_wh = M["source_says"], M["eye_open"], M["whisper"]
t_rule_end = M["rule_end"]; t_snap = M["snap"]
t_sonrule = sent("Her son")["start"]; t_hatch = sent("So at the birth")["start"]; t_vom = sent("He vomited")["start"]; t_neverbe = sent("Surely")["start"]
t_newborn = sent("So he swallowed")["start"]; t_stone = sent("But Rhea")["start"]; t_shout = sent("She gave")["start"]; t_fires = sent("Then the fires")["start"]
t_devis = sent("Devising")["start"]; t_still = sent("If Hesiod")["start"]
# ---------- bed: bass-lyre drone (D) + storm wind ----------
fm = 73.4 + 0.6*np.sin(2*np.pi*0.05*t_all)
drone = np.sin(2*np.pi*np.cumsum(fm)/SR)*0.5 + 0.3*np.sin(2*np.pi*np.cumsum(fm*1.5*(1+0.002*np.sin(2*np.pi*0.08*t_all)))/SR) + 0.25*np.sin(2*np.pi*np.cumsum(fm*0.5)/SR) \
        + 0.10*np.sin(2*np.pi*np.cumsum(fm*1.0595*2)/SR)*(0.5+0.5*np.sin(2*np.pi*0.06*t_all))        # b2 minor-2nd shimmer (Phrygian dread)
wind = lp(noise(len(t_all)/SR), 500, 2)*5*(0.5+0.5*np.sin(2*np.pi*0.1*t_all+2))**1.7 + hp(lp(noise(len(t_all)/SR), 1400, 2), 400)*0.9*(0.4+0.6*np.sin(2*np.pi*0.15*t_all)**2)
gust = sm([0, t_cronus, t_cronus+1, t_marry-1, t_marry+1, t_warn, t_hatch, t_crash, t_ath+2, t_cut, TOTAL], [0.9, 0.9, 0.3, 0.3, 0.75, 0.9, 1.0, 1.0, 0.7, 0, 0])      # cave (Othrys) quieter wind
lvl = sm([0, M["rule_end"], t_cronus, t_marry, t_warn, t_ham, t_hatch, t_hend-0.2, t_hend+0.1, t_crash-0.02, t_crash+0.05, t_ath+3, t_son, t_cut-0.03, t_cut, TOTAL],
         [0.55, 0.5, 0.45, 0.42, 0.5, 0.7, 0.8, 0.75, 0.22, 0.22, 0.9, 0.6, 0.5, 0.4, 0, 0])   # dip to thin drone after hatchet, then crash
thin = sm([0, t_hend-0.1, t_hend+0.2, t_crash, t_crash+0.05, TOTAL], [1, 1, 0.0, 0.0, 1, 1])   # during the pause only the low fundamental remains
low = np.sin(2*np.pi*np.cumsum(fm*0.5)/SR)*0.5
buf += (((drone*0.5)*thin + low*(1-thin)*1.0) + wind*0.28*gust)*lvl
# sparse bass-lyre plucks (D phrygian: D, Eb, F, A, C) - gaps widen where tension is low, vanish in the pause and after the cut
notes = [73.4, 73.4*1.0595, 87.3, 110.0, 98.0, 146.8]
tp = 1.2
while tp < t_cut - 1.5:
    if not (t_hend-0.5 < tp < t_crash+0.1):
        f = notes[int(rng.integers(0, len(notes)))]*(2 if rng.random() < 0.3 else 1)
        put(pluck(f, 3.0, 1.0, 0.6), tp, 0.10 if tp > t_warn else 0.08)
    tp += float(np.interp(tp, [0, t_warn, t_ham, t_hatch], [4.2, 3.4, 2.4, 1.9]))*float(rng.uniform(0.8, 1.2))
# ---------- hook 0-3.1 ----------
put(impact(), 0.0, 0.9); put(subdrop(2.5), 0.0, 0.7); put(whoosh(0.5, 500, 6000, 0.8, rev=True), 0.0, 0.0)
put(lightning(1.0), 1.7, 0.55)                       # shot #2 flash
put(whoosh(0.7, 400, 5000, 0.8, rev=True), t_snap-0.7, 0.7); put(boom(0.9, 70, 30), t_snap, 0.8)   # snapback
# ---------- Othrys cave: embers, drip, reverse-suck at swallowing ----------
put(crackle(t_apol-t_cronus, 18), t_cronus, 0.10)
for tt in (t_cronus+1.4, t_cronus+4.1, t_cronus+9.2): put(np.sin(2*np.pi*1500*T(0.3))*np.exp(-T(0.3)/0.04)*0.25, tt, 0.5)     # water drip
put(thunder(3.5, 0.7), t_cronus+0.2, 0.4)
put(whoosh(0.9, 3500, 300, 0.9, rev=False), t_newborn-0.15, 0.55); put(boom(0.6, 60, 32), t_newborn+0.7, 0.55)      # inhale then thud
put(lp(noise(0.5), 900, 1)*np.exp(-T(0.5)/0.25)*0.5, t_stone+1.3, 0.2)            # swaddled stone thud
put(cupclink(), t_apol+1.2, 0.8); put(lp(noise(1.2), 1800, 1)*np.sin(np.pi*T(1.2)/1.2)**2*0.2, t_apol+1.5, 0.3)        # silver cup + pour
put(whoosh(1.0, 300, 2500, 0.8), t_vom-0.3, 0.45); put(boom(0.5, 90, 40), t_vom+0.6, 0.5)                           # retch + stone drop
put(padchord([73.4, 110.0, 138.6], sent("Surely")["end"]-t_neverbe+0.8, 0.9), t_neverbe-0.1, 0.35)
# ---------- Olympus: storm ----------
put(thunder(4.0, 1.0), t_marry-0.5, 0.45)
put(ceramic_crack(0.9, 0.7), t_warn+0.55, 0.4)          # floor crack insert (#18)
put(thunder(4.5, 1.0), t_warn-0.1, 0.55)
put(crackle(1.3, 70)*np.minimum(T(1.3)/0.1, 1), t_sonrule+0.35, 0.35); put(lightning(0.9), t_sonrule+0.35, 0.35)      # bolt gripped
put(whoosh(0.8, 3000, 400, 0.7), t_swal-0.2, 0.45); put(boom(0.8, 65, 30), t_swal+0.5, 0.7)                           # swallowed her
put(ceramic_crack(0.9, 0.5), t_father-0.2, 0.35)                                                                       # "He had become his father": glaze crack
put(subdrop(2.0), t_father, 0.5)
for k, tt in enumerate((t_dared+0.3, t_dared+1.6)): put(cupclink(0.5), tt, 0.0)
put(lp(noise(2.6), 1200, 1)*np.sin(np.pi*T(2.6)/2.6)**2*0.5, t_fires, 0.35)     # fires leaning: air pulled toward him (against wind)
# ---------- heartbeat accelerates from the warning; hammer = clang riding the beat ----------
bp = lambda t: float(np.interp(t, [t_warn, t_swal, t_father, t_ham, t_hatch, t_hend, t_crash], [52, 58, 66, 88, 108, 120, 120]))
th = t_warn + 0.4
while th < t_hend - 0.1:
    g = float(np.interp(th, [t_warn, t_ham, t_hatch, t_hend], [0.25, 0.5, 0.8, 0.9]))
    lubdub(th, g)
    if th > t_ham: put(clang(float(rng.choice([740, 830, 920])), 1.0, 0.5 + 0.5*(th-t_ham)/(t_hend-t_ham)), th, 0.5)     # hammer-heartbeat inside the skull
    th += 60/bp(th)
put(ceramic_crack(0.6, 0.5), t_ham+1.0, 0.3)
put(ceramic_crack(0.7, 0.5), t_still+0.8, 0.3)                                    # shadow on the wall cracks (#39)
put(whoosh(1.3, 500, 4500, 0.9, rev=True), t_hatch+2.4, 0.5)                      # hatchet lifts
# ---------- pause: drone-only until crash ----------
# ---------- CRASH: white flash before the axe lands; ceramic crack + sub drop + glass ----------
put(impact(3.0), t_crash, 1.0); put(subdrop(3.5), t_crash, 1.0); put(ceramic_crack(1.1, 1.0), t_crash, 0.8); put(lightning(1.2), t_crash, 0.5)
put(lp(noise(2.0), 2200, 2)*np.exp(-T(2.0)/0.6)*0.25, t_crash+0.05, 0.3)   # was 5 kHz hiss
put(padchord([293.7, 440.0, 587.3], 3.0, 0.8, 0.9), t_ath, 0.12)                    # flashing gold: bright suspended chord (D-A-D)
put(thunder(3.0, 0.8), t_shout, 0.5); put(whoosh(0.5, 800, 5000, 0.7), t_shout-0.05, 0.4)
put(boom(0.7, 70, 30), sent("The daughter")["start"]+0.55, 0.6)                   # "anyway"
put(whoosh(0.8, 300, 4000, 0.7, rev=True), t_son-0.7, 0.4)
# ---------- music HARD CUT (applied to everything above via lvl; SFX gate below) ----------
cutmask = sm([0, t_cut-0.02, t_cut, TOTAL], [1, 1, 0, 0])
buf *= cutmask
buf *= sm([0, 76.9, 77.2, 77.85, 77.94, TOTAL], [1, 1, 0.3, 0.3, 1, 1])   # rut am nhe giua "gold" va "She": nhip tho truoc tieng thet (-10 dB)
# ---------- after the cut: only diegetic sounds (feast, cup, wine). No music. ----------
put(cupclink(0.9), t_feast+2.4, 0.5)                                              # raised cup
put(cuproll(1.7), t_wine-0.35, 0.5)                                               # silver cup rolls
rip = fw("ripple", t_wine)["start"]; hb = fw("heartbeat", t_wine)["start"]
put(wine_ripple(2.2, 1.0), rip-0.1, 0.5)                                          # wine rings, heartbeat-slow
put(boom(0.5, 60, 34), hb+0.25, 0.5); put(boom(0.4, 56, 34), hb+0.5, 0.35)
# ---------- bed filler: low drone + wind + wine ripple so only ONE intentional silence (96.2-96.98) remains ----------
def bedfill(t0, t1, g):
    d = t1-t0; tt = T(d)
    w = lp(noise(d), 380, 2)*(0.7+0.3*np.sin(2*np.pi*0.3*tt)) + 0.8*np.sin(2*np.pi*73.4*tt)*0.5
    return w*np.minimum(tt/0.5, 1)*np.minimum((d-tt)/0.4, 1)*g
t_vend = sent("No ancient")["end"]
put(bedfill(t_cut+0.3, t_vend+0.1, 0.5), t_cut+0.3, 1.0)      # under "But the wine ... born" (gap 93.0-96.1 was dead air)
put(wine_ripple(1.6, 0.9), t_src-0.9, 0.3)
put(bedfill(98.0, 98.95, 0.45), 98.0, 1.0)                    # between "Not" and "yet" (whisper bed, very low)
put(bedfill(99.7, 100.8, 0.4), 99.7, 1.0)                     # after "yet", into CTA
# ---------- eye open (100.3 in script): short dry stinger in the silence, then nothing before the whisper ----------
put(boom(1.0, 55, 30, 8, 0.3), t_eye, 0.7); put(ceramic_crack(0.7, 0.8), t_eye, 0.55)
put(np.sin(2*np.pi*2900*T(1.0))*np.exp(-T(1.0)/0.3)*0.25 + np.sin(2*np.pi*3090*T(1.0))*np.exp(-T(1.0)/0.35)*0.2, t_eye+0.05, 0.4)   # thin cracked-glaze ring
buf *= sm([0, t_wh-0.32, t_wh-0.16, t_wh+0.0, t_wh+0.01, TOTAL+5], [1, 1, 0, 0, 1, 1])[:len(buf)]                                                   # silent bed under the whisper and CTA
from scipy.signal import butter, sosfilt
x = buf[:int(TOTAL*SR)]
x = sosfilt(butter(2, 25, 'hp', fs=SR, output='sos'), x); x = sosfilt(butter(4, 7000, 'lp', fs=SR, output='sos'), x)   # no DC/rumble, nothing above 7 kHz
x = x - x.mean(); pk = np.abs(x).max(); x = x/pk*0.85
with wave.open(f"{H}/music.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes())
cues = {"stinger_hook": 0.0, "lightning_flash": 1.7, "snapback": round(t_snap, 2), "cronus_cave": round(t_cronus, 2), "apollodorus_plate": round(t_apol, 2),
        "thunder_warning": round(t_warn, 2), "bolt_grip": round(t_sonrule+0.35, 2), "swallow_her": round(t_swal, 2), "he_became_father_crack": round(t_father, 2),
        "hammer_start": round(t_ham, 2), "pause_start": round(t_hend, 2), "crash_stinger_subdrop": round(t_crash, 2), "athena_gold": round(t_ath, 2), "athena_shout": round(t_shout, 2),
        "son_loop": round(t_son, 2), "feast": round(t_feast, 2), "music_cut": round(t_cut, 2), "wine_ripple": round(rip, 2), "eye_open_stinger": round(t_eye, 2),
        "whisper": round(t_wh, 2), "cta": round(M["cta"], 2), "silence": [round(t_hend, 2), round(t_crash, 2)], "silence_full": [round(sent("No ancient")["end"], 2), round(t_eye, 2)]}
json.dump(cues, open(f"{H}/cues.json", "w"), indent=1)
print("music.wav", round(TOTAL, 1), "s peak", round(float(np.abs(x).max()), 3)); print(cues)
