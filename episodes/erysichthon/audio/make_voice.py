#!/usr/bin/env python3
"""erysichthon voices (all offline): narrator = Kokoro 60% am_onyx + 40% bm_george -> voice_fx deep; nymph curse = layered female (main + low + airy double + hall);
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
FEM = T.resolve_voice(k, "af_nicole:0.5,af_kore:0.5")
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
    elif spk == "nymph":      # dying dryad: three layers, mourning hall reverb
        a, sr = k.create(text, voice=FEM, speed=0.92, lang="en-us"); sf.write(raw, a, sr)
        ff("-i", raw, "-filter_complex",
           "[0:a]aresample=44100,asplit=3[a][b][c];"
           "[a]rubberband=pitch=0.93:formant=preserved,highpass=f=140,acompressor=threshold=-24dB:ratio=3:makeup=3[m];"
           "[b]rubberband=pitch=0.55:formant=preserved,lowpass=f=1800,volume=0.7[lo];"
           "[c]rubberband=pitch=1.12,highpass=f=1500,volume=0.28,adelay=45|45,aecho=0.8:0.7:70|140:0.35|0.2[hi];"
           "[m][lo][hi]amix=inputs=3:normalize=0,aecho=0.85:0.65:120|260|420:0.35|0.25|0.15,alimiter=limit=0.89", "-ar", "48000", fx)
    else:                     # famine: breathy whisper + low shadow
        a, sr = k.create(text, voice=FEM, speed=0.7, lang="en-us"); sf.write(raw, a, sr)
        ff("-i", raw, "-filter_complex",
           "[0:a]aresample=44100,asplit=2[a][b];"
           "[a]rubberband=pitch=0.88,highpass=f=200,equalizer=f=6500:t=q:w=1:g=7,acompressor=threshold=-26dB:ratio=4:makeup=6[w];"
           "[b]rubberband=pitch=0.6,lowpass=f=900,volume=0.55[l];"
           "[w][l]amix=inputs=2:normalize=0,aecho=0.8:0.8:90|190:0.3|0.2,volume=1.6,alimiter=limit=0.89", "-ar", "48000", fx)
    trim(fx); x, sr = sf.read(fx)
    out.append({"id": uid, "speaker": spk, "text": text, "anchor": anchor, "gap": gap, "file": f"clips/{uid}.wav", "dur": len(x)/sr})
    print(uid, round(len(x)/sr, 2), flush=True)
json.dump(out, open(f"{HERE}/units.json", "w"), indent=1)
