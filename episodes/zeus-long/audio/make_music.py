#!/usr/bin/env python3
"""Nhạc nền tổng hợp (D thứ, pad + trống + chuông), cường độ theo chương của anim/timeline.json -> audio/music.wav
   python3 episodes/zeus-long/audio/make_music.py   (chạy SAU build_timeline.py; không dùng sample bên ngoài nên không vướng bản quyền)"""
import json
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, lfilter, oaconvolve
A = Path(__file__).resolve().parent; ROOT = A.parent; SR = 48000
tl = json.loads((ROOT / 'anim' / 'timeline.json').read_text(encoding='utf-8'))
total = tl['duration'] + 1.0; N = int(total * SR); rng = np.random.default_rng(11)
T0 = {s['n']: s['t0'] for s in tl['shots']}
def lp(x, f, o=2): b, a = butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low'); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, f / (SR / 2), 'high'); return lfilter(b, a, x)
# ---- đường cường độ theo chương (điểm: shot -> mức 0..1), nội suy tuyến tính, cú lửng #134 = tắt
KEYS = [(1, .55), (3, .5), (12, .6), (13, .32), (24, .45), (39, .6), (40, .85), (58, .8), (59, .45), (69, .65), (70, .4), (91, .6), (92, .35), (105, .5), (107, .55), (114, .85), (115, 1.0), (116, .55), (125, .5), (126, .4), (132, .32), (133, .3)]
kt = np.array([T0[n] for n, _ in KEYS]); kv = np.array([v for _, v in KEYS])
t = np.arange(N) / SR; I = np.interp(t, kt, kv)
CH = [(0, 'Dm'), (1, 'Bb'), (2, 'Gm'), (3, 'Am')]
CHORD = {'Dm': [73.42, 110.0, 146.83, 174.61], 'Bb': [58.27, 87.31, 116.54, 146.83], 'Gm': [49.0, 73.42, 98.0, 116.54], 'Am': [55.0, 82.41, 110.0, 130.81]}
STEP = 8.0; pad = np.zeros(N); sub = np.zeros(N); bells = np.zeros(N)
def saw(f, tt): return 2 * ((f * tt) % 1.0) - 1
nseg = int(np.ceil(total / STEP)) + 1
for k in range(nseg):
    name = CH[k % 4][1]; s0 = k * STEP; L = STEP + 3.0
    i0 = int(s0 * SR); n = int(L * SR); n = min(n, N - i0)
    if n <= 0: break
    tt = np.arange(n) / SR; seg = np.zeros(n)
    for f in CHORD[name]:
        for det in (-0.6, 0.0, 0.7):
            seg += saw(f * (1 + det * 0.004), tt + rng.random())
    cut = 450 + 900 * float(np.mean(I[i0:i0 + n]))
    seg = lp(seg, cut, 2) / 12
    env = np.clip(tt / 2.0, 0, 1) * np.clip((L - tt) / 3.0, 0, 1)
    pad[i0:i0 + n] += seg * env
    # sub (gốc xuống 1 quãng tám)
    r = CHORD[name][0] / 2; sub[i0:i0 + n] += np.sin(2 * np.pi * r * tt) * env * 0.5
pad *= (0.55 + 0.7 * I); sub *= (0.4 + 0.8 * I)
# ---- chuông/pluck thưa
step = 0
while True:
    tb = 3.0 + step * 2.6 + rng.random() * 1.4; step += 1
    if tb > total - 3: break
    ii = int(tb * SR)
    if rng.random() > 0.25 + 0.55 * I[min(ii, N - 1)]: continue
    f = rng.choice(CHORD[CH[int(tb // STEP) % 4][1]]) * rng.choice([2, 4]); d = int(3.2 * SR); tt = np.arange(d) / SR
    x = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 2.01 * f * tt) + 0.15 * np.sin(2 * np.pi * 3.02 * f * tt)) * np.exp(-tt * 1.6) * 0.5
    j = min(N, ii + d); bells[ii:j] += x[:j - ii]
# ---- trống: nhịp tim 60 bpm khi căng, taiko dồn ở chương 3 và đoạn rìu
drums = np.zeros(N)
def thump(t0, a=1.0, f0=70, dur=0.5):
    i = int(t0 * SR)
    if i >= N: return
    d = int(dur * SR); tt = np.arange(d) / SR; x = np.sin(2 * np.pi * np.cumsum(f0 * np.exp(-tt * 6)) / SR) * np.exp(-tt * 7) + 0.3 * hp(rng.standard_normal(d), 900) * np.exp(-tt * 40)
    j = min(N, i + d); drums[i:j] += a * x[:j - i]
tb = 0.0
while tb < total - 2:
    lv = float(I[int(tb * SR)])
    if lv > 0.5: thump(tb, 0.35 + 0.8 * (lv - 0.5));
    if lv > 0.72 and (int(tb) % 2 == 0): thump(tb + 0.5, 0.45 * lv, 55)
    tb += 1.0
# riser 4 s trước cú rìu (#115) + hit
rs = T0[115]; n4 = int(4 * SR); tt = np.arange(n4) / SR; ris = hp(rng.standard_normal(n4), 400) * (tt / 4) ** 2 * 0.6
i = int((rs - 4) * SR); bells_r = np.zeros(N); bells_r[i:i + n4] = ris[:max(0, min(n4, N - i))]
# ---- reverb dài cho pad + chuông
ir_n = int(2.6 * SR); ir = lp(rng.standard_normal(ir_n), 3000) * np.exp(-np.arange(ir_n) / SR * 1.8); ir /= np.abs(ir).sum() ** 0.5 * 12
wet = oaconvolve(pad + bells * 0.8, ir, mode='full')[:N]
mus = pad * 0.55 + wet * 0.8 + sub * 0.7 + bells * 0.5 + drums * 0.55 + bells_r * 0.5
# tắt ở cú lửng (#134), quay lại rất nhẹ ở #135; fade in/out
env = np.ones(N); env[:int(2 * SR)] = np.linspace(0, 1, int(2 * SR)); env[-int(3 * SR):] *= np.linspace(1, 0, int(3 * SR))
a0 = int((T0[134] - 0.1) * SR); a1 = int(T0[135] * SR)
env[a0:a0 + int(0.12 * SR)] *= np.linspace(1, 0, int(0.12 * SR)); env[a0 + int(0.12 * SR):a1] = 0
m = min(N - a1, int(2 * SR)); env[a1:a1 + m] *= np.linspace(0, 0.5, m)
mus *= env; mus = np.tanh(mus / (np.abs(mus).max() + 1e-9) * 1.6) / np.tanh(1.6) * 0.9
sf.write(str(A / 'music.wav'), mus.astype(np.float32), SR); print('wrote music.wav', round(total, 1), 's')
