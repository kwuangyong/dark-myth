#!/usr/bin/env python3
"""kuchisake-onna score + SFX (numpy/scipy, no samples) -> music.wav. Drone + wind + accelerating heartbeat, stingers; NO war drums.
Cues are anchored on sections.json / words.json. Hard music cut before the final whisper. Run: python3 make_music.py"""
import json, os, wave
import numpy as np
from scipy.signal import lfilter
H = os.path.dirname(os.path.abspath(__file__)); SR = 44100
rng = np.random.default_rng(7)
W = json.load(open(f"{H}/words.json")); S = json.load(open(f"{H}/sections.json"))
TOTAL = S["duration"] + 1.5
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
def sent(prefix, nth=0): return [s for s in S["sentences"] if s["text"].startswith(prefix)][nth]
def fw(word, after=0.0, nth=0):
    c = [w for w in W if w["word"].lower().strip(".,?!'\"") == word.lower() and w["start"] >= after]
    return c[nth]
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

def stinger_rit(d=1.4):   # shrieking violin-like rit: detuned high glissando + noise
    t = T(d); f = 1800*(1+0.35*np.sin(2*np.pi*0.0*t)) * (1 - 0.25*t/d)
    ph = 2*np.pi*np.cumsum(f)/SR; x = np.sin(ph)+0.6*np.sin(ph*1.5*1.01)+0.4*np.sin(ph*1.414)
    x = x*(0.6+0.4*np.sin(2*np.pi*11*t)) + hp(noise(d), 4000)*0.5
    return np.tanh(x*0.9)*np.minimum(t/0.01, 1)*np.exp(-t/0.5)*0.9
def heart(g=1.0):
    return boom(0.35, 62, 38, 14, 0.10)*g
def lubdub(t, g):
    put(heart(1.0), t, g); put(heart(0.7), t+0.19, g*0.7)
def swell(freqs, d, g=1.0): return padchord(freqs, d, g, 0.8)
# ---------- anchors ----------
t_hookend = 3.0
t_story = sent("Japan")["start"]
t_rule = sent("Earlier")["start"]
t_fog = sent("Then a tall")["end"]
t_ap = sent("Am I pretty?")["start"]; t_en = sent("Even now")["start"]
t_no = sent("Say no")["start"]; t_low = fw("lowers")["start"]; t_match = sent("Say yes again")["start"]
t_run = sent("Kenji ran,")["start"]; t_fl = sent("Then the fluorescent"); t_dark = fw("out", after=t_fl["start"])["start"]; t_shears = sent("And from")["start"]; t_sh = fw("shears")["start"]
t_corn = sent("Cornered")["start"]
p = [s for s in S["sentences"] if s["text"].startswith("Pomade")]; t_p1, t_p2, t_p3 = p[0]["start"], p[1]["start"], p[2]["start"]
t_flinch = sent("She flinched")["start"]; t_home = sent("He ran home")["start"]
t_safe = sent("Safe")["start"]; t_but = sent("But she")["start"]; t_mask_end = sent("But she")["end"]
t_whisper = sent("Am I pretty... now")["start"]; t_whisper_end = sent("Am I pretty... now")["end"]
t_cut = t_but - 0.06                                  # HARD CUT right before the line that precedes the whisper
# ---------- bed: drone + wind ----------
fm = 48 + 2*np.sin(2*np.pi*0.04*t_all)
drone = np.sin(2*np.pi*np.cumsum(fm)/SR)*0.5 + 0.30*np.sin(2*np.pi*np.cumsum(fm*1.5*(1+0.003*np.sin(2*np.pi*0.09*t_all)))/SR) + 0.2*np.sin(2*np.pi*np.cumsum(fm*0.5)/SR)
minor = 0.12*np.sin(2*np.pi*np.cumsum(fm*2.378)/SR)*(0.5+0.5*np.sin(2*np.pi*0.07*t_all))   # dissonant minor-3rd shimmer
wind = lp(noise(len(t_all)/SR+1e-6), 700, 2)*9*(0.5+0.5*np.sin(2*np.pi*0.11*t_all+2))**1.7 + hp(lp(noise(len(t_all)/SR+1e-6), 2600, 1), 900)*5*(0.4+0.6*np.sin(2*np.pi*0.17*t_all)**2)
lvl = np.interp(t_all, [0, 3, t_story, t_rule, t_en, t_dark, t_corn, t_p3+0.8, t_flinch+1.5, t_home, t_safe, t_cut-0.1, t_cut, TOTAL],
                       [0.55, .45, .4, .45, .6, .8, .9, .35, .6, .3, .25, .3, 0, 0])
buf += (drone*0.5 + minor + wind*0.28)*lvl
# ---------- rain / train / fluorescent beds ----------
def rain_raw(n): return hp(lp(noise(n), 7000, 1), 600)*6 + hp(lp(noise(n), 3000, 1), 300)*3
RN = len(t_all)/SR
rain = rain_raw(RN)
tun = lp(rain, 2300, 2)
for dly, gg in ((0.07, 0.55), (0.16, 0.4), (0.29, 0.28), (0.47, 0.18)):
    k = int(dly*SR); tun[k:] += tun[:-k]*gg if False else 0
tun2 = tun.copy()
for dly, gg in ((0.07, 0.55), (0.16, 0.4), (0.29, 0.28), (0.47, 0.18)):
    k = int(dly*SR); tun2[k:] += tun[:-k]*gg
drip = np.zeros(len(t_all))
for tt in np.sort(rng.uniform(21, 54, 70)):
    i = int(tt*SR); d = tick(float(rng.uniform(900, 1800)), 0.04)*0.5
    drip[i:i+len(d)] += d
t_tun_in, t_tun_out = 21.0, 54.2
t_rain_off = fw("home", after=t_home)["start"] + 0.2
sm = lambda xs, ys: np.interp(t_all, xs, ys)
g_out = sm([0, t_tun_in-0.4, t_tun_in+0.8, t_tun_out-0.2, t_tun_out+0.6, t_rain_off, t_rain_off+0.7, TOTAL], [1, 1, 0, 0, 1, 1, 0, 0])
g_in = sm([0, t_tun_in-0.4, t_tun_in+0.8, t_tun_out-0.2, t_tun_out+0.6, TOTAL], [0, 0, 1, 1, 0, 0])
g_in = g_in*(0.6+0.4*np.sin(2*np.pi*0.2*t_all)**2)
station_gust = 0.8 + 0.2*np.sin(2*np.pi*0.13*t_all)
buf += rain*0.06*g_out*station_gust + tun2*0.10*g_in + drip*0.35*g_in
# fluorescent tube: hum + flicker; steps off at LIGHT_T
LIGHT_T = [t_dark - 0.2, t_dark + 0.55, t_dark + 1.15, t_sh - 0.5]
hum = (np.sin(2*np.pi*100*t_all) + 0.5*np.sin(2*np.pi*200*t_all) + 0.25*np.sin(2*np.pi*300*t_all) + hp(noise(RN), 2000)*0.15)*0.25
flick = (rng.random(len(t_all)//2000+2) > 0.35).astype(float); flick = np.repeat(flick, 2000)[:len(t_all)]
flick = lp(flick, 400, 1)
on_a = np.where((t_all > t_tun_in) & (t_all < t_ap + 0.4), 1.0, 0.0)               # tunnel: tube flickers while she appears
on_hook = np.where(t_all < 2.8, 1.0, 0.0)
hum_gate = sm([0]+[x for tt in LIGHT_T for x in (tt-0.01, tt+0.04)]+[TOTAL], [0.0]+[v for j in range(4) for v in (1-0.25*j, 1-0.25*(j+1))]+[0])
on_b = np.where((t_all > t_ap + 0.4) & (t_all < t_sh - 0.5 + 0.1), 1.0, 0.0)
flick_all = np.where((on_a > 0) | (on_hook > 0), 0.5 + 0.5*flick, 1.0)
buf += hum*0.10*flick_all*(on_a + on_hook + on_b*hum_gate)
for tt in rng.uniform(21.2, t_ap, 7): put(tick(float(rng.uniform(1200, 3000)), 0.02), tt, 0.4)
# distant last train at the station (rumble + clack + horn), leaves ~ shot 17
t_tr = 17.3
trn = T(5.0); env = np.exp(-((trn-1.8)**2)/(2*1.1**2))
train = lp(noise(5.0), 220, 2)*14*env
for q in np.arange(0.3, 4.6, 0.27 - 0.0): 
    pass
put(train, t_tr, 0.55)
for q in np.arange(0.4, 4.4, 0.26): put(tick(520, 0.05), t_tr + q, 0.22*float(np.exp(-((q-1.8)**2)/(2*1.2**2))))
hn = T(1.6); horn = (np.sin(2*np.pi*392*hn) + np.sin(2*np.pi*494*hn)*0.8)*np.minimum(hn/0.12, 1)*np.minimum((1.6-hn)/0.5, 1)*0.5
put(lp(horn, 1500, 1), t_tr + 0.2, 0.28)
# ---------- hook 0-3 ----------
put(impact(), 0.0, 0.9); put(rumble(2.6), 0.0, 0.45); put(stinger_rit(), 0.05, 0.8)       # mask drop stinger
put(tick(3000, 0.02), 0.95, 0.5); put(hiss(0.8), 1.0, 0.4)
put(impact(), 1.9, 0.7)
put(whoosh(0.6, 400, 5000, 0.85, rev=True), 2.2, 0.9); put(boom(0.8, 70, 30), 2.8, 0.8)    # rewind glitch
# ---------- heartbeat (accelerates), no drums ----------
bp = lambda t: float(np.interp(t, [3, t_rule, t_en, t_run, t_dark, t_corn, t_p1, t_flinch, t_home, t_cut], [48, 56, 70, 100, 124, 138, 90, 62, 54, 54]))
th = 3.2
while th < t_cut - 0.4:
    g = float(np.interp(th, [3, t_en, t_dark, t_corn, t_p1, t_flinch, t_cut], [0.28, 0.4, 0.65, 0.9, 0.3, 0.5, 0.3]))
    if not (t_p1 - 0.05 < th < t_p3 + 0.5): lubdub(th, g)   # heart holds its breath during Pomade x3
    th += 60/bp(th)
# ---------- story / rule ----------
put(whoosh(0.9, 300, 2500, 0.5), t_story - 0.2, 0.35)
put(swell([110, 164.8, 220], 3.0, 0.7), t_rule - 0.2, 0.5)             # warm-ish grandma kitchen, fragile
put(hiss(1.2), fw("shadows")["start"], 0.45); put(rumble(3.0, 0.8), t_fog - 1.5, 0.5)
# ---------- she appears ----------
put(boom(1.5, 70, 28), t_fog, 0.9); put(stinger_rit(0.9), t_fog + 0.05, 0.6)
put(stinger_rit(), t_ap - 0.05, 0.75); put(impact(1.6), t_ap - 0.05, 0.4)           # "Am I pretty?"
put(thunder(1.4), t_no, 0.25)
put(whoosh(1.0, 200, 3000, 0.6), t_low - 0.25, 0.45)                        # mask slides off
# "Even now?": big stinger + flash
put(impact(3.0), t_en - 0.03, 1.0); put(stinger_rit(1.6), t_en - 0.02, 1.0); put(boom(1.6, 60, 24), t_en, 0.9)
put(hiss(1.2), t_en + 0.1, 0.6)
# ---------- escalation ----------
put(whoosh(0.8, 200, 2500, 0.5), t_run, 0.6)                                # she runs / whip-pan
t_cor = fw("far", after=t_run)["start"]; put(boom(0.9, 90, 36), t_cor + 0.05, 0.8); put(tick(2500, 0.03), t_cor + 0.1, 0.5)   # she is already there
# lights out, one by one (hum steps down, see fluorescent bed below)
for j, tt in enumerate(LIGHT_T):
    put(tick(1400 - 150*j, 0.05), tt, 0.7); put(boom(0.5, 80 - 6*j, 34), tt, 0.4 + 0.1*j); put(tick(300, 0.08), tt + 0.03, 0.5)
# shears: glint
put(tick(5200, 0.12), t_shears + 0.35, 0.8); put(hp(noise(0.5), 5000)*np.exp(-T(0.5)/0.12)*0.8, t_shears + 0.35, 0.6)   # metal slide
put(tick(6800, 0.15), t_sh, 0.9); put(whoosh(0.4, 3000, 9000, 0.7), t_sh - 0.2, 0.4)
put(charge(t_corn - (t_sh + 0.6) + 1.2, 140, 1800, 0.8), t_sh + 0.6, 0.55)     # tension riser into the turn
# ---------- turn: Pomade x3 ----------
for j, tt in enumerate([t_p1, t_p2, t_p3]):
    put(boom(0.7, 50 + 6*j, 26), tt - 0.02, 0.55 + 0.2*j)
    put(tick(1000 + 400*j, 0.06), tt, 0.5)
put(stinger_rit(1.5), t_p3 + 0.55, 1.0); put(impact(3.0), t_p3 + 0.58, 1.0)  # flinch stinger
td = T(3.4); drop = np.sin(2*np.pi*np.cumsum(95*np.exp(-td/0.9)+26)/SR)*np.minimum(td/0.04, 1)*np.exp(-td/1.8)
put(drop, t_p3 + 0.58, 1.5); put(rumble(3.0, 0.9), t_p3 + 0.58, 0.6)         # sub drop
put(whoosh(0.9, 3500, 200, 0.7), t_p3 + 0.1, 0.5)                          # reverse: slow-mo
t_stag = fw("hurt")["start"]; put(whoosh(0.9, 200, 3000, 0.5), t_stag - 0.8, 0.45)
# ---------- home: false safety ----------
put(swell([196.0, 247.0, 293.7, 392.0], t_safe + 0.9 - t_home + 0.2, 0.8), t_home - 0.1, 0.55)   # fragile major, "safe"
put(boom(0.5, 80, 40, 8, 0.18), t_safe, 0.3)
# ---------- HARD CUT ----------
buf[int(t_cut*SR):] = 0
# mask reveal stinger sits inside the silence, decays before the whisper; then true silence
t_rev = t_mask_end - 0.35
put(stinger_rit(0.6), t_rev, 0.8); put(boom(0.5, 60, 30), t_rev, 0.8)
i1 = int((t_whisper - 0.22)*SR); buf[i1:int(t_whisper_end*SR)+int(0.1*SR)] = 0      # silence cradles the whisper
# after the whisper: faint cold return under the CTA
put(rumble(TOTAL - t_whisper_end - 0.5, 0.6), t_whisper_end + 0.1, 0.35)
out = buf[:int(TOTAL*SR)]
out[-int(0.4*SR):] *= np.linspace(1, 0, int(0.4*SR))
pk = np.max(np.abs(out)); out = np.tanh(out/pk*1.4)/np.tanh(1.4)*0.9
x = np.clip(np.stack([out, out], 1), -1, 1)
with wave.open(f"{H}/music.wav", "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x*32767).astype("<i2").tobytes())
cues = dict(hook=0.0, rewind=2.8, story=round(t_story, 2), rule=round(t_rule, 2), appear=round(t_fog, 2), am_i_pretty=round(t_ap, 2), even_now=round(t_en, 2), run=round(t_run, 2),
            lights_out=round(t_dark, 2), shears=round(t_sh, 2), pomade=[round(t_p1, 2), round(t_p2, 2), round(t_p3, 2)], flinch_stinger_subdrop=round(t_p3+0.58, 2),
            home=round(t_home, 2), music_cut=round(t_cut, 2), mom_reveal_stinger=round(t_rev, 2), whisper=round(t_whisper, 2))
print("music.wav", round(len(out)/SR, 2)); print(json.dumps(cues)); json.dump(cues, open(f"{H}/cues.json", "w"), indent=1)
