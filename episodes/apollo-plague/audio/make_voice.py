#!/usr/bin/env python3
"""Narration for apollo-plague: Kokoro blend (am_onyx .6 + bm_george .4) -> voice_fx deep (line 25 -> whisper), placed with gaps.
Outputs clips/u_NN.wav, voice_dark.wav, voice.txt, units.json (sentence start/end times, s)."""
import json, re, subprocess, sys, os
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f"{HERE}/../../..")
sys.path.insert(0, f"{ROOT}/tools")
import tts_kokoro as T
from kokoro_onnx import Kokoro
SPEED = float(os.environ.get("SPEED", "1.055")); GAP = 0.35; SR = 48000
txt = open(f"{HERE}/../script.md", encoding="utf-8").read()
S = [(int(m.group(1)), m.group(2).replace("(thì thầm)", "").strip())
     for m in (re.match(r"> (\d+)\. (.*?)(?:\s{2,}\(.*\))?$", l) for l in txt.splitlines() if l.startswith("> ")) if m]
S = [(n, re.sub(r"\s+\(nhịp.*$", "", t)) for n, t in S]
assert len(S) == 26, len(S)
open(f"{HERE}/voice.txt", "w").write("\n".join(re.sub(r"\*", "", t) for _, t in S) + "\n")
c = T.DEFAULT_CACHE; k = Kokoro(str(c/"kokoro-v1.0.onnx"), str(c/"voices-v1.0.bin")); voice = T.resolve_voice(k, T.DEFAULT_VOICE)
out = []; units = []; t = 0.0
for n, text in S:
    plain = text.replace("*", "")
    sp = SPEED * (0.9 if n == 25 else 1.0)
    audio, sr = k.create(plain, voice=voice, speed=sp, lang="en-us")
    raw = f"{HERE}/clips/u_{n:02d}_raw.wav"; fx = f"{HERE}/clips/u_{n:02d}.wav"
    sf.write(raw, audio, sr)
    subprocess.run(["bash", f"{ROOT}/tools/voice_fx.sh", raw, fx, "whisper" if n == 25 else "deep"], check=True)
    x, s2 = sf.read(fx); x = x if x.ndim == 1 else x[:, 0]
    idx = np.where(np.abs(x) > 0.01)[0]; x = x[max(idx[0]-int(.02*s2), 0):min(idx[-1]+int(.25*s2 if n == 25 else .06*s2), len(x))]
    if n == 25: x = x * 1.0
    sf.write(fx, x.astype(np.float32), s2)
    # gaps: after hook line a bit longer; ~0.8 s silence after line 24 (music cut) before whisper
    lead = {1: 0.25, 2: max(0, 3.4 - (t + 0.25 + len(x)/s2) + GAP) if False else 0.0, 25: 0.80}.get(n, 0.0)
    if n > 1: t += GAP + (0.5 - GAP if n in (10, 19) else 0)
    if n == 25: t += 0.80 - GAP
    units.append({"n": n, "text": text, "start": round(t + (0.25 if n == 1 else 0), 3), "end": round(t + (0.25 if n == 1 else 0) + len(x)/s2, 3)})
    if n == 1: t += 0.25
    out.append((t, x)); t += len(x)/s2
total = t + 0.6
y = np.zeros(int(total*SR) + SR, dtype=np.float32)
for st, x in out:
    i = int(st*SR); y[i:i+len(x)] += x
y = y[:int(total*SR)]
sf.write(f"{HERE}/voice_dark.wav", y, SR)
json.dump(units, open(f"{HERE}/units.json", "w"), indent=1, ensure_ascii=False)
print("voice_dark.wav", round(len(y)/SR, 2), "s"); [print(u["n"], u["start"], u["end"]) for u in units]
