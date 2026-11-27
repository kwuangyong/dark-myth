#!/usr/bin/env python3
"""la-llorona score + SFX (numpy/scipy, no samples) -> music.wav. Drone + river/water + wind + heartbeat, stingers at hook / turn / reveal.
Cry SFX (far / fainter x3 / name whisper) come from clips/cry_far*.wav, name_whisper.wav (make_voice.py). NO war drums.
HARD music cut after "Safe." (warm music dies, only drips remain), silence cradles the final whisper. Run: python3 make_music.py"""
import json, os, wave, subprocess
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
RN0 = TOTAL; buf = np.zeros(int(TOTAL*SR)+SR*4); t_all = np.arange(len(buf))/SR
def put(x, t, g=1.0):
    i = int(t*SR)
    if i < 0 or i >= len(buf): return
    x = x[:len(buf)-i]; buf[i:i+len(x)] += x*g
def sent(prefix, nth=0): return [s for s in S["sentences"] if s["text"].startswith(prefix)][nth]
def fw(word, after=0.0, nth=0):
    c = [w for w in W if w["word"].lower().strip(".,?!:'\"") == word.lower() and w["start"] >= after]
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
def chirps(d, f=4600, rate=11, g=1.0):          # dawn birds / night insects: tremolo-gated sine bursts
    t = T(d); gate = (np.sin(2*np.pi*rate*t) > 0.25).astype(float); gate = lp(gate, 90, 1)
    x = (np.sin(2*np.pi*f*t + 3*np.sin(2*np.pi*35*t)) + 0.4*np.sin(2*np.pi*f*1.5*t))*gate
    return x*(0.7+0.3*np.sin(2*np.pi*0.3*t))*g
def load(p):
    r = subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"pipe:1"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()
CRY1 = load(f"{H}/clips/cry_far.wav"); CRY2 = load(f"{H}/clips/cry_far2.wav"); NAME = load(f"{H}/clips/name_whisper.wav")
def plink(f=1500, d=0.25):   # water drop: pitch-up sine blip + tiny noise tick, ringing tail
    t = T(d); ph = 2*np.pi*np.cumsum(f*(1+0.9*np.exp(-t*60)))/SR
    return (np.sin(ph)*np.exp(-t/0.07) + 0.2*hp(noise(d), 3000)*np.exp(-t/0.01))*0.8
def hoof(d=0.12): t = T(d); return (np.sin(2*np.pi*np.cumsum(140*np.exp(-t*20)+70)/SR)*np.exp(-t/0.04) + hp(noise(d), 1200)*np.exp(-t/0.015)*0.6)
def lap(d, g=1.0):     # river lapping bed: band noise with slow swell
    t = T(d); n = noise(d); x = lp(n, 900, 2) - lp(n, 180, 2)
    return x*10*(0.45+0.55*np.sin(2*np.pi*0.23*t+1.3)**2)*(0.7+0.3*np.sin(2*np.pi*0.61*t))*g
def engine(d, g=1.0):  # truck idle: low pulsing hum
    t = T(d); ph = 2*np.pi*np.cumsum(52+1.2*np.sin(2*np.pi*0.7*t))/SR
    return (np.sin(ph)+0.6*np.sin(2*ph)+0.4*np.sin(3*ph))*(0.7+0.3*np.sin(2*np.pi*12*t))*np.minimum(t/0.2, 1)*np.minimum((d-t)/0.15, 1)*g
def static(d, g=1.0): t = T(d); return hp(lp(noise(d), 7000, 1), 1500)*4*(0.5+0.5*(noise(d) > 0.2))*np.minimum(t/0.02, 1)*np.minimum((d-t)/0.05, 1)*g
# ---------- anchors (sections.json) ----------
t_1509 = sent("In 1509")["start"]; t_oh = sent("Oh, my")["start"]; t_oh_end = sent("Oh, my")["end"]; t_florentine = sent("The Florentine")["start"]; t_scholars = sent("Some scholars")["start"]
t_span = sent("Then the Spanish")["start"]; t_span_end = sent("Then the Spanish")["end"]; t_legend = sent("Legend says")["start"]; t_grief = sent("Grief took")["start"]; t_now = sent("Now she must")["start"]
t_19 = sent("Nineteenth")["start"]; t_every = sent("Everywhere")["start"]; t_ay = sent("Ay, mis")["start"]; t_ay_end = sent("Ay, mis")["end"]
t_today = sent("Today")["start"]; t_today_end = sent("Today")["end"]; t_grand = sent("His grandmother")["start"]; t_never = sent("Never answer")["start"]; t_they = sent("They say")["start"]
t_smiled = sent("Mateo only")["start"]; t_far = sent("Then, far")["start"]; t_far_end = sent("Then, far")["end"]; t_eng = sent("His engine")["start"]; t_eng_end = sent("His engine")["end"]
t_called = sent("The cry called")["start"]; t_hisname = sent("His name")["start"]; t_wet = sent("Wet footprints")["start"]; t_wet_end = sent("Wet footprints")["end"]
t_f1 = sent("The cry grew")["start"]; t_f1_end = sent("The cry grew")["end"]; f2 = sent("Fainter.", 0); f3 = sent("Fainter.", 1)
t_und = sent("And Mateo")["start"]; t_closer = sent("Fainter meant")["start"]; t_closer_end = sent("Fainter meant")["end"]
t_stop = sent("He stopped")["start"]; t_stop_end = sent("He stopped")["end"]; t_noturn = sent("He did not")["start"]; t_noturn_end = sent("He did not")["end"]
t_cold = sent("Something cold")["start"]; t_cold_end = sent("Something cold")["end"]; t_faded = sent("The cry faded")["start"]; t_faded_end = sent("The cry faded")["end"]
t_reach = sent("He reached")["start"]; t_safe = sent("Safe")["start"]; t_safe_end = sent("Safe")["end"]; t_ceil = sent("Then, from")["start"]; t_ceil_end = sent("Then, from")["end"]
t_curt = sent("Behind the")["start"]; t_curt_end = sent("Behind the")["end"]; t_wh = sent("¿Dónde")["start"]; t_wh_end = sent("¿Dónde")["end"]
t_cut = t_safe_end + 0.04          # HARD CUT: warm music dies right after "Safe."
t_crash = t_stop_end + 0.32        # turn: slow-mo crash into the eyes (#51), in the pause before "He did not turn"
# ---------- bed: drone + wind + river ----------
fm = 46 + 1.6*np.sin(2*np.pi*0.04*t_all)
drone = np.sin(2*np.pi*np.cumsum(fm)/SR)*0.5 + 0.30*np.sin(2*np.pi*np.cumsum(fm*1.5*(1+0.003*np.sin(2*np.pi*0.09*t_all)))/SR) + 0.2*np.sin(2*np.pi*np.cumsum(fm*0.5)/SR)
minor = 0.12*np.sin(2*np.pi*np.cumsum(fm*2.378)/SR)*(0.5+0.5*np.sin(2*np.pi*0.07*t_all))
wind = lp(noise(len(t_all)/SR+1e-6), 700, 2)*9*(0.5+0.5*np.sin(2*np.pi*0.11*t_all+2))**1.7 + hp(lp(noise(len(t_all)/SR+1e-6), 2600, 1), 900)*5*(0.4+0.6*np.sin(2*np.pi*0.17*t_all)**2)
lvl = np.interp(t_all, [0, 3.2, t_1509, t_span, t_legend, t_now, t_today, t_grand, t_far, t_eng, t_eng+0.5, t_wet, t_closer_end, t_stop, t_stop+0.4, t_crash, t_crash+2.5, t_cold_end, t_faded, t_reach, t_safe, t_cut-0.08, t_cut, TOTAL],
                       [0.6, .55, .5, .55, .45, .4, .4, .35, .5, .6, .15, .5, .8, .85, .12, 1.0, .5, .3, .3, .25, .3, .3, 0, 0])
buf += (drone*0.5 + minor + wind*0.28)*lvl
riv = lap(len(t_all)/SR)
g_riv = np.interp(t_all, [0, t_today-1, t_today, t_eng, t_eng+0.4, t_cold_end, t_faded, t_safe, t_cut-0.05, t_cut, TOTAL], [0.7, 0.8, 0.35, 0.35, 0.8, 0.9, 0.6, 0.3, 0.3, 0, 0])
buf += riv*0.08*g_riv
for tt in np.sort(rng.uniform(1.0, t_cut-0.3, 38)): put(plink(float(rng.uniform(900, 2200)), 0.2), tt, float(rng.uniform(0.04, 0.12)))   # water drops on the lake / river
# ---------- hook 0-3.6 ----------
put(impact(), 0.0, 0.85); put(rumble(2.6), 0.0, 0.45); put(stinger_rit(), 0.05, 0.7)
put(CRY1, 0.5, 0.30)
put(plink(1300, 0.3), 0.9, 0.7); put(plink(1700, 0.3), 1.6, 0.6)
put(whoosh(0.5, 400, 5000, 0.85, rev=True), 1.0, 0.8); put(boom(0.8, 70, 30), 1.3, 0.7)      # whip-pan into #2
put(tick(2600, 0.02), 2.6, 0.5); put(boom(0.9, 80, 32), 2.6, 0.8); put(hiss(0.8), 2.5, 0.5)    # snap-turn
# ---------- origin: Tenochtitlan ----------
put(whoosh(0.9, 300, 2500, 0.5), t_1509 - 0.2, 0.35); put(boom(1.2, 60, 30), t_1509 - 0.1, 0.45)
put(swell([73.4, 110.0, 138.6], t_oh_end - t_oh + 1.5, 0.8), t_oh - 0.2, 0.45)                 # soft dread under the cry
put(hiss(1.2), t_florentine + 0.3, 0.35); put(rumble(t_scholars - t_florentine, 0.6), t_florentine, 0.3)
put(swell([98.0, 146.8, 233.1], 3.0, 0.7), t_scholars - 0.2, 0.4)
# hooves + whip: "Then the Spanish came"
put(whoosh(0.6, 3000, 300, 0.4), t_span - 0.3, 0.4)
for q in range(14):
    tt = t_span + 0.05 + q*0.17 + (0.08 if q % 3 == 2 else 0); put(hoof(), tt, 0.55*(1 - q*0.02))
put(boom(1.0, 60, 28), t_span + 1.5, 0.5)
# colonial: legend / grief
put(swell([110.0, 130.8, 164.8, 196.0], t_grief - t_legend + 0.5, 0.7), t_legend - 0.1, 0.4)      # fragile, sad
put(hiss(1.0), t_grief, 0.3); put(plink(1000, 0.4), fw("river", after=t_grief)["start"], 0.7)
put(rumble(t_19 - t_now, 0.7), t_now, 0.4); put(whoosh(0.8, 2000, 300, 0.5), t_now - 0.1, 0.3)
for tt in np.sort(rng.uniform(t_19, t_19 + 3.0, 8)): put(tick(float(rng.uniform(1500, 3200)), 0.012), tt, float(rng.uniform(0.1, 0.2)))   # candle / quill ticks
# ---------- now: Mateo ----------
put(CRY2, t_ay_end - 0.1, 0.0)
put(static(0.9), t_today + 1.4, 0.0)
put(engine(t_eng - t_today + 0.1, 1.0), t_today - 0.1, 0.22)                                     # truck idle
put(static(t_today_end - fw("Mateo", after=t_today)["start"] + 0.6, 1.0), fw("Mateo", after=t_today)["start"] - 0.1, 0.10)     # radio static
for tt in np.sort(rng.uniform(t_grand, t_they + 2.0, 24)): put(tick(float(rng.uniform(1800, 4200)), 0.012), tt, float(rng.uniform(0.08, 0.2)))   # candle crackle
put(swell([110, 164.8, 220], 3.0, 0.7), t_grand - 0.1, 0.35)
put(hiss(1.4), fw("fainter", after=t_they)["start"] - 0.2, 0.4); put(rumble(2.5, 0.8), fw("closer", after=t_they)["start"] - 0.5, 0.4)
put(engine(t_eng - t_smiled + 0.1, 1.0), t_smiled - 0.1, 0.22)
# ---------- escalation ----------
put(CRY1, t_far_end - 0.9, 0.45)                                                            # far cry, in the water
put(boom(1.0, 75, 30), t_far_end - 0.6, 0.5)
put(boom(1.6, 70, 24), t_eng - 0.02, 0.9); put(rumble(1.8, 0.9), t_eng, 0.5); put(tick(300, 0.1), t_eng, 0.6)    # engine dies: sub drop + clunk
put(NAME, t_hisname - 0.05, 0.95)                                                           # "Ma-teo" whispered
put(stinger_rit(0.8), t_hisname, 0.4)
for q in range(6): put(plink(500 + 40*q, 0.25), t_wet + 0.9 + q*0.34, 0.5); put(boom(0.2, 140, 60, 25, 0.04), t_wet + 0.9 + q*0.34, 0.25)   # wet footprints
# fainter x3: cry quieter each time + distance (lower gain, shorter)
for tt, g in ((t_f1_end - 0.2, 0.40), (f2["end"] - 0.15, 0.20), (f3["end"] - 0.15, 0.09)): put(CRY1[:int(2.0*SR)]*np.linspace(1, 0.2, int(2.0*SR))[:len(CRY1[:int(2.0*SR)])], tt, g)
put(CRY1[:int(1.2*SR)], t_closer + 0.1, 0.03)                                                # near mute: "fainter = closer"
put(whoosh(0.6, 200, 2500, 0.5), t_und - 0.3, 0.3); put(tick(1500, 0.05), t_und + 0.2, 0.4)    # flash of grandmother's candle
put(charge(t_stop - t_closer, 120, 1500, 0.7), t_closer, 0.45)                              # riser to the breath hold
# ---------- turn ----------
put(boom(0.9, 50, 26), t_stop - 0.05, 0.4)
put(whoosh(0.5, 3500, 200, 0.7), t_crash - 0.45, 0.5)                                       # reverse into the slow-mo
put(stinger_rit(1.6), t_crash, 1.0); put(impact(3.0), t_crash + 0.02, 1.0)
td = T(3.4); drop = np.sin(2*np.pi*np.cumsum(95*np.exp(-td/0.9)+26)/SR)*np.minimum(td/0.04, 1)*np.exp(-td/1.8)
put(drop, t_crash + 0.02, 1.5); put(rumble(3.0, 0.9), t_crash + 0.02, 0.55)
put(whoosh(0.9, 200, 3000, 0.5), t_noturn_end - 0.4, 0.4)                                   # snap back to real speed
put(whoosh(1.4, 600, 4500, 0.5), t_cold + 0.1, 0.55); put(hiss(1.6), t_cold + 0.3, 0.5)     # cold white shape slides past
put(swell([98, 146.8, 196], 3.0, 0.7), t_cold_end - 1.5, 0.35)                              # dissolves
# ---------- false safety ----------
put(engine(2.4, 1.0), t_faded - 0.8, 0.22)                                                  # engine starts again
put(boom(0.9, 70, 38, 8, 0.2), t_faded - 0.8, 0.5)
t_ch = np.arange(0, 1)  # (birdsong via chirps, dawn)
put(chirps(t_safe_end - t_reach + 0.1, 3800, 5.0, 0.5)*np.minimum(T(t_safe_end - t_reach + 0.1)/0.8, 1), t_reach - 0.1, 0.05)
put(swell([196.0, 247.0, 293.7, 392.0], t_safe_end - t_reach + 0.4, 0.8), t_reach - 0.1, 0.55)  # warm, fragile major
put(boom(0.5, 80, 40, 8, 0.18), t_safe, 0.3)
bp = lambda t: float(np.interp(t, [t_today, t_grand, t_far, t_eng, t_wet, t_f1, t_closer, t_stop], [48, 52, 66, 88, 104, 116, 128, 132]))
th = t_today + 0.3
while th < t_stop - 0.05:
    g = float(np.interp(th, [t_today, t_far, t_eng, t_wet, t_closer, t_stop], [0.25, 0.32, 0.5, 0.65, 0.85, 0.6])); lubdub(th, g); th += 60/bp(th)    # heart stops at "He stopped breathing"
th = t_faded + 0.3
while th < t_cut - 0.4: lubdub(th, 0.25); th += 60/62                                          # slow heart returns, relief
# ---------- HARD CUT, then only water ----------
buf[int(t_cut*SR):] = 0
for q in range(3): put(plink(1100 - 60*q, 0.35), t_cut + 0.6 + q*0.55, 0.9 - 0.1*q)             # single drops in the silence (#59)
put(plink(900, 0.4), t_ceil + 0.2, 1.0)
for q in range(6): put(plink(820 + 30*q, 0.35), t_ceil + 1.0 + q*(0.5 - 0.05*q), 0.9)         # drip quickens: puddle spreads
put(lap(t_curt - t_ceil, 1.0)*np.minimum(T(t_curt - t_ceil)/1.0, 1), t_ceil, 0.04)
put(plink(950, 0.4), t_curt + 0.3, 0.9)
t_rev = t_curt_end - 0.12
put(stinger_rit(0.7), t_rev, 0.5); put(boom(0.6, 60, 28), t_rev, 0.5)                          # soft reveal stinger (#63), decays before the whisper
i1 = int((t_wh - 0.22)*SR); buf[i1:int(t_wh_end*SR)+int(0.1*SR)] = 0                         # silence cradles the whisper
put(rumble(TOTAL - t_wh_end - 0.5, 0.6), t_wh_end + 0.1, 0.30); put(plink(900, 0.5), t_wh_end + 0.5, 0.5)
out = buf[:int(TOTAL*SR)]
out[-int(0.4*SR):] *= np.linspace(1, 0, int(0.4*SR))
pk = np.max(np.abs(out)); out = np.tanh(out/pk*1.4)/np.tanh(1.4)*0.9
x = np.clip(np.stack([out, out], 1), -1, 1)
with wave.open(f"{H}/music.wav", "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x*32767).astype("<i2").tobytes())
cues = dict(hook_stinger=0.0, snap_turn=2.6, origin=round(t_1509, 2), spanish_hooves=round(t_span, 2), legend=round(t_legend, 2), today_heart_in=round(t_today, 2), far_cry=round(t_far_end-0.9, 2),
            engine_dies=round(t_eng, 2), name_whisper=round(t_hisname-0.05, 2), fainter=[round(t_f1_end-0.2, 2), round(f2["end"]-0.15, 2), round(f3["end"]-0.15, 2)], heart_stops=round(t_stop, 2),
            turn_crash_51=round(t_crash, 2), music_cut=round(t_cut, 2), reveal_stinger_63=round(t_rev, 2), whisper=round(t_wh, 2))
print("music.wav", round(len(out)/SR, 2)); print(json.dumps(cues)); json.dump(cues, open(f"{H}/cues.json", "w"), indent=1)
