#!/usr/bin/env python3
"""odin-aun voices (all offline): narrator = Kokoro 60% am_onyx + 40% bm_george -> voice_fx deep; nymph curse = layered female (main + low + airy double + hall);
Famine whisper = female whisper + low shadow layer. Writes clips/<id>.wav + units.json (durations)."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f"{HERE}/../../..")
sys.path.insert(0, f"{ROOT}/tools"); sys.path.insert(0, HERE)
import tts_kokoro as T
from kokoro_onnx import Kokoro
from units import UNITS
SPEED = float(os.environ.get("SPEED", "1.12"))
c = T.DEFAULT_CACHE; k = Kokoro(str(c/"kokoro-v1.0.onnx"), str(c/"voices-v1.0.bin"))
NARR = T.resolve_voice(k, T.DEFAULT_VOICE)
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
def trim(p, pre=0.02, post=0.08):
    x, sr = sf.read(p); x = x if x.ndim == 1 else x[:, 0]; idx = np.where(np.abs(x) > 0.01)[0]
    sf.write(p, x[max(idx[0]-int(pre*sr), 0): min(idx[-1]+int(post*sr), len(x))].astype(np.float32), sr)
out = []
for i, (uid, spk, text, anchor, gap) in enumerate(UNITS):
    raw = f"{HERE}/clips/{uid}_raw.wav"; fx = f"{HERE}/clips/{uid}.wav"
    if spk == "narrator":
        a, sr = k.create(text, voice=NARR, speed=SPEED, lang="en-us"); sf.write(raw, a, sr)
        subprocess.run(["bash", f"{ROOT}/tools/voice_fx.sh", raw, fx, "deep"], check=True, capture_output=True)
    else:                     # Odin: layered, deep, resonant whisper (main -3.5st formant kept, -9st sub layer, airy double, hall)
        a, sr = k.create(text, voice=NARR, speed=0.78, lang="en-us"); sf.write(raw, a, sr)
        ff("-i", raw, "-filter_complex",
           "[0:a]aresample=44100,asplit=3[a][b][c];"
           "[a]rubberband=pitch=0.82:formant=preserved,highpass=f=70,equalizer=f=140:t=q:w=1:g=5,acompressor=threshold=-24dB:ratio=4:makeup=5[m];"
           "[b]rubberband=pitch=0.56,lowpass=f=1400,volume=0.85[lo];"
           "[c]rubberband=pitch=1.0:formant=preserved,highpass=f=1800,equalizer=f=6000:t=q:w=1:g=6,volume=0.42,adelay=30|30,aecho=0.8:0.7:80|170:0.35|0.2[hi];"
           "[m][lo][hi]amix=inputs=3:normalize=0,aecho=0.85:0.7:140|310|520:0.4|0.28|0.16,volume=1.5,alimiter=limit=0.89", "-ar", "48000", fx)
    trim(fx); x, sr = sf.read(fx)
    out.append({"id": uid, "speaker": spk, "text": text, "anchor": anchor, "gap": gap, "file": f"clips/{uid}.wav", "dur": len(x)/sr})
    print(uid, round(len(x)/sr, 2), flush=True)
json.dump(out, open(f"{HERE}/units.json", "w"), indent=1)
