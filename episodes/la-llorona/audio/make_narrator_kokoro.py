#!/usr/bin/env python3
"""la-llorona narrator: KOKORO-82M (kokoro-onnx), NOT edge-tts. Re-voice the narrator with Kokoro-82M blend 60% am_onyx + 40% bm_george -> voice_fx.sh deep (same as tools/tts_kokoro.py --fx deep).
Updates clips/u_NN.wav + units.json for narrator units only (Llorona es-MX-Dalia clips untouched; run make_voice.py first for those). Run: cd audio && export PYTHONPATH=../../../tools && python3 make_narrator_kokoro.py && python3 post_voice.py && python3 make_music.py && bash mix_test.sh. Word marks: faster-whisper model host is blocked
by the proxy, so marks are aligned from the audio: speech/silence segmentation + syllable-weighted spread inside each segment."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f"{HERE}/../../..")
sys.path.insert(0, f"{ROOT}/tools")
import tts_kokoro as T
from kokoro_onnx import Kokoro
SPEED = float(os.environ.get("SPEED", "1.2"))
c = T.DEFAULT_CACHE; k = Kokoro(str(c/"kokoro-v1.0.onnx"), str(c/"voices-v1.0.bin")); voice = T.resolve_voice(k, T.DEFAULT_VOICE)
U = json.load(open(f"{HERE}/units.json"))
def syl(w): return max(1, len(re.findall(r"[aeiouy]+", w.lower())))
def align(x, sr, words):
    env = np.abs(x); hop = int(.01*sr); e = np.array([env[i:i+hop].max() for i in range(0, len(env)-hop, hop)])
    on = e > 0.02; segs = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and (on[j] or (j+int(.12/.01) < len(on) and on[j:j+int(.12/.01)].any() and False)): j += 1
            segs.append([i*.01, j*.01]); i = j
        else: i += 1
    # merge gaps < 0.14 s
    m = []
    for s in segs:
        if m and s[0]-m[-1][1] < 0.14: m[-1][1] = s[1]
        else: m.append(s)
    t0, t1 = m[0][0], m[-1][1]
    W = [syl(w) + (0.6 if re.search(r"[,;.:]$", w) else 0) * 0 for w in words]
    # cumulative speech-time axis (silences removed), then spread by syllables
    tot = sum(b-a for a, b in m); cum = np.cumsum([0]+W)/sum(W)*tot
    def real(tt):
        for a, b in m:
            if tt <= b-a: return a+tt
            tt -= b-a
        return m[-1][1]
    return [(real(cum[i]), real(cum[i+1])) for i in range(len(words))]
for i, u in enumerate(U):
    if u["speaker"] != "narrator": continue
    audio, sr = k.create(u["text"], voice=voice, speed=SPEED, lang="en-us")
    raw = f"{HERE}/clips/u_{i:02d}_raw.wav"; fx = f"{HERE}/clips/u_{i:02d}.wav"
    sf.write(raw, audio, sr); subprocess.run(["bash", f"{ROOT}/tools/voice_fx.sh", raw, fx, "deep"], check=True)
    x, s2 = sf.read(fx); x = x if x.ndim == 1 else x[:, 0]
    idx = np.where(np.abs(x) > 0.01)[0]; a0 = max(idx[0]-int(.02*s2), 0); b0 = min(idx[-1]+int(.08*s2), len(x)); x = x[a0:b0]
    sf.write(fx, x.astype(np.float32), s2)
    words = [w for w in re.sub(r"[;]", "", u["text"]).split()]
    al = align(x, s2, [re.sub(r"[^\w']", "", w) or w for w in words])
    u["words"] = [{"word": re.sub(r"[.,;!?]+$", "", w), "start": a, "end": b} for w, (a, b) in zip(words, al)]
    u["dur"] = len(x)/s2; print(i, round(u["dur"], 2), u["text"][:50], flush=True)
json.dump(U, open(f"{HERE}/units.json", "w"), indent=1, ensure_ascii=False)
