#!/usr/bin/env python3
"""Ghép giọng đọc + SFX tổng hợp + ambient -> audio/mix.wav (loudnorm -14 LUFS).
   python3 episodes/zeus-long/audio/make_audio.py   (cần audio/voice_track.json, audio/sfx_events.json, anim/timeline.json)"""
import json, subprocess
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, lfilter
A = Path(__file__).resolve().parent; ROOT = A.parent
SR = 48000
vt = json.loads((A / 'voice_track.json').read_text(encoding='utf-8')); sfx = json.loads((A / 'sfx_events.json').read_text())
tl = json.loads((ROOT / 'anim' / 'timeline.json').read_text(encoding='utf-8'))
N = int((vt['total'] + 1.0) * SR); rng = np.random.default_rng(5)
def lp(x, f, o=2): b, a = butter(o, f / (SR / 2), 'low'); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, f / (SR / 2), 'high'); return lfilter(b, a, x)
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def S_boom(d=2.2, a=1.0): t = tt(d); n = lp(noise(d), 380) * np.exp(-t * 2.2); s = np.sin(2 * np.pi * (46 - 8 * t) * t) * np.exp(-t * 1.6); x = 3.0 * n + 0.9 * s; return a * x / np.abs(x).max()
def S_hit(): return 0.7 * S_boom(0.9, 1.0)
def S_crack(): t = tt(0.7); n = hp(noise(0.7), 1800) * np.exp(-t * 18) + lp(noise(0.7), 600) * np.exp(-t * 4) * 0.5; return 0.55 * n / np.abs(n).max()
def S_whoosh(): t = tt(0.55); env = np.sin(np.pi * np.clip(t / 0.55, 0, 1)) ** 2; n = noise(0.55); x = lp(hp(n, 500), 3500) * env; return 0.45 * x / np.abs(x).max()
def S_gulp(): t = tt(0.4); f = 130 - 160 * t; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9); return 0.8 * x
def S_heart(): t = tt(2.8); x = np.zeros_like(t)
def _thump(t0, a): i = int(t0 * SR); tt_ = tt(0.18); return i, a * np.sin(2 * np.pi * 58 * tt_) * np.exp(-tt_ * 22)
def S_heart():
    x = np.zeros(int(3.0 * SR))
    for b in range(3):
        for off, a in ((0.0, 1.0), (0.24, 0.7)):
            i, w = _thump(b * 0.95 + off, a); x[i:i + len(w)] += w[:len(x) - i]
    return 0.9 * x
def S_stinger(): t = tt(1.4); saw = 2 * ((110 * t) % 1) - 1; saw2 = 2 * ((117 * t) % 1) - 1; x = lp(saw + saw2, 700) * (1 - np.exp(-t * 7)) * np.exp(-t * 1.5); return 0.6 * x / np.abs(x).max()
def S_rumble(): t = tt(2.0); x = lp(noise(2.0), 120) * np.sin(np.pi * t / 2.0) ** 0.7; return 0.9 * x / np.abs(x).max()
SYN = dict(boom=S_boom, hit=S_hit, crack=S_crack, whoosh=S_whoosh, gulp=S_gulp, heart=S_heart, stinger=S_stinger, rumble=S_rumble)
GAIN = dict(boom=0.55, hit=0.4, crack=0.3, whoosh=0.28, gulp=0.5, heart=0.45, stinger=0.4, rumble=0.35)
def place(buf, x, t0, g=1.0):
    i = int(t0 * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += g * x[:j - i]
# voice
voice = np.zeros(N)
for l in vt['lines']:
    x, sr = sf.read(str(A / l['file'])); assert sr == SR, sr
    if x.ndim > 1: x = x.mean(axis=1)
    place(voice, x, l['start'])
# sfx
sfxb = np.zeros(N); last = {}
for t0, kind in sfx:
    if kind in last and t0 - last[kind] < 0.4: continue
    last[kind] = t0; place(sfxb, SYN[kind](), t0, GAIN[kind])
# ambient: nâu + drone, tắt phụt ở cú lửng (#134), quay lại nhẹ ở #135
amb = lp(rng.standard_normal(N), 160) * 0.5
t = np.arange(N) / SR; amb += 0.35 * (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 82.5 * t + 1.1)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.07 * t))
amb /= np.abs(amb).max(); amb *= 0.13
env = np.ones(N); env[:int(2 * SR)] = np.linspace(0, 1, int(2 * SR)); env[-int(3 * SR):] *= np.linspace(1, 0, int(3 * SR))
t134 = next(s['t0'] for s in tl['shots'] if s['n'] == 134); t135 = next(s['t0'] for s in tl['shots'] if s['n'] == 135)
a0, a1 = int((t134 - 0.15) * SR), int(t135 * SR)
env[a0:a0 + int(0.08 * SR)] *= np.linspace(1, 0, int(0.08 * SR)); env[a0 + int(0.08 * SR):a1] = 0
env[a1:a1 + int(1.5 * SR)] *= np.linspace(0, 0.6, int(1.5 * SR))
# ducking theo giọng
ve = lp(np.abs(voice), 3, 1); ve = ve / (ve.max() + 1e-9); duck = 1 - 0.55 * np.clip(ve * 4, 0, 1)
music, msr = sf.read(str(A / 'music.wav')); assert msr == SR; music = np.pad(music, (0, max(0, N - len(music))))[:N]
mduck = 1 - 0.45 * np.clip(ve * 4, 0, 1)
mix = voice * 1.35 + sfxb * 0.95 + amb * env * duck * 0.5 + music * 0.34 * mduck
# heartbeat dưới cú lửng
for k in range(4): place(mix, S_heart()[: int(1.2 * SR)], t134 + 0.5 + k * 1.0, 0.30)
mix = np.tanh(mix * 0.9) / np.tanh(0.9)
raw = A / 'mix_raw.wav'; sf.write(str(raw), mix.astype(np.float32), SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af', 'loudnorm=I=-12:TP=-1.0:LRA=9', '-ar', '48000', str(A / 'mix.wav')], check=True)
raw.unlink(); print('wrote', A / 'mix.wav', round(N / SR, 1), 's')
