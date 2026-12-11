#!/usr/bin/env python3
"""zeus-metis voice units. Parses `>` lines of ../script.md (trailing parentheticals = notes, NOT spoken) -> units.json + clips/u_NN.wav.
Narrator: Kokoro 60% am_onyx + 40% bm_george -> tools/voice_fx.sh deep (speed 1.2; hook sentence 1.3).
Whisper "Not... yet.": female Kokoro af_nicole, dry/close, noise-vocoded breath layer + slightly detuned/offset ghost layer, peak checked.
Word marks: faster-whisper model host is blocked by the proxy -> marks aligned from audio (speech segmentation + syllable spread)."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f"{HERE}/../../..")
sys.path.insert(0, f"{ROOT}/tools")
import tts_kokoro as T
from kokoro_onnx import Kokoro
CL = f"{HERE}/clips"; os.makedirs(CL, exist_ok=True)
c = T.DEFAULT_CACHE; k = Kokoro(str(c/"kokoro-v1.0.onnx"), str(c/"voices-v1.0.bin")); voice = T.resolve_voice(k, T.DEFAULT_VOICE)
PRON = {"Metis": "Meetiss", "Rhea": "Reea"}            # TTS-only respelling (checked via phonemizer: mi:tis / ri:@)
items = []; started = False
for line in open(f"{HERE}/../script.md", encoding="utf-8"):
    if line.startswith("## STORY"): started = True
    if line.startswith("### Đếm") or line.startswith("## Vòng"): break
    if started and line.startswith(">"):
        raw = line.lstrip("> ").strip()
        whisper = raw.startswith("(thì thầm")
        body = re.sub(r"\([^)]*\)\s*", "", raw).replace("*", "").replace("…", "...").strip()
        if body: items.append((body, "whisper" if whisper else "narrator"))
units = []
for t, spk in items:
    parts = [t] if spk == "whisper" else [p for p in re.split(r"(?<=[^.][.?!])\s+", t) if p]
    for j, p in enumerate(parts): units.append({"text": p, "speaker": spk, "line_first": j == 0})
def syl(w): return max(1, len(re.findall(r"[aeiouy]+", w.lower())))
def align(x, sr, words):
    hop = int(.01*sr); e = np.array([np.abs(x[i:i+hop]).max() for i in range(0, len(x)-hop, hop)]); on = e > 0.02; segs = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]: j += 1
            segs.append([i*.01, j*.01]); i = j
        else: i += 1
    m = []
    for s in segs:
        if m and s[0]-m[-1][1] < 0.14: m[-1][1] = s[1]
        else: m.append(s)
    W = [syl(w) for w in words]; tot = sum(b-a for a, b in m); cum = np.cumsum([0]+W)/sum(W)*tot
    def real(tt):
        for a, b in m:
            if tt <= b-a: return a+tt
            tt -= b-a
        return m[-1][1]
    return [(real(cum[i]), real(cum[i+1])) for i in range(len(words))]
def whisper_clip(fx):
    parts = []
    for w, sp in (("Not...", 0.82), ("yet.", 0.78)):
        a, sr = k.create(w, voice="af_nicole", speed=sp, lang="en-us"); parts.append((a, sr))
    sr = parts[0][1]; gap = np.zeros(int(0.34*sr)); x = np.concatenate([parts[0][0], gap, parts[1][0]]).astype(np.float64)
    x = x/np.abs(x).max()
    sos_b = butter(4, [1500, 7500], "band", fs=sr, output="sos"); env = np.abs(x); env = sosfilt(butter(2, 40, "low", fs=sr, output="sos"), env)
    rng = np.random.default_rng(3); breath = sosfilt(sos_b, rng.standard_normal(len(x)))*env*2.2     # noise-vocoded breathy layer
    body = sosfilt(butter(2, 140, "high", fs=sr, output="sos"), x)*0.55
    off = int(0.028*sr); g0 = resample_poly(body, 1000, 1030); g0 = np.pad(g0, (0, max(0, len(body)-off-len(g0))))[:len(body)-off]; ghost = np.concatenate([np.zeros(off), g0])   # detuned/offset whisper, ~ -9 dB
    ghost = sosfilt(butter(2, 3500, "low", fs=sr, output="sos"), ghost)*0.35
    y = body + breath*0.55 + ghost; y = sosfilt(butter(2, 9500, "low", fs=sr, output="sos"), y)
    y = np.tanh(y*1.1); y = y/np.abs(y).max()*10**(-4.5/20)       # peak -4.5 dBFS (never clip 0 dBFS)
    idx = np.where(np.abs(y) > 0.01)[0]; y = y[max(idx[0]-int(.02*sr), 0): idx[-1]+int(.12*sr)]
    n = int(.01*sr); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
    sf.write(fx, y.astype(np.float32), sr); return y, sr
for i, u in enumerate(units):
    fx = f"{CL}/u_{i:02d}.wav"; u["file"] = os.path.basename(fx)
    if u["speaker"] == "whisper":
        x, s2 = whisper_clip(fx); u["words"] = [{"word": "Not", "start": 0.0, "end": 0.55}, {"word": "yet", "start": 0.55, "end": len(x)/s2}]
        # refine yet start from the real gap
        env = np.abs(x) > 0.02; idx = np.where(env)[0]; gaps = np.where(np.diff(idx) > 0.2*s2)[0]
        if len(gaps): g = gaps[0]; u["words"] = [{"word": "Not", "start": idx[0]/s2, "end": idx[g]/s2}, {"word": "yet", "start": idx[g+1]/s2, "end": len(x)/s2}]
    else:
        tts = u["text"]
        for a, b in PRON.items(): tts = re.sub(rf"\b{a}\b", b, tts)
        spd = 1.3 if i == 0 else float(os.environ.get("SPEED", "1.2"))
        audio, sr = k.create(tts, voice=voice, speed=spd, lang="en-us"); raw = f"{CL}/u_{i:02d}_raw.wav"; sf.write(raw, audio, sr)
        subprocess.run(["bash", f"{ROOT}/tools/voice_fx.sh", raw, fx, "deep"], check=True)
        x, s2 = sf.read(fx); x = x if x.ndim == 1 else x[:, 0]
        idx = np.where(np.abs(x) > 0.01)[0]; x = x[max(idx[0]-int(.02*s2), 0): min(idx[-1]+int(.08*s2), len(x))]
        sf.write(fx, x.astype(np.float32), s2); os.remove(raw)
        words = u["text"].split(); al = align(x, s2, [re.sub(r"[^\w']", "", w) or w for w in words])
        u["words"] = [{"word": re.sub(r"[.,;!?:]+$", "", w), "start": a, "end": b} for w, (a, b) in zip(words, al)]
    u["dur"] = len(x)/s2; u["peak_db"] = round(20*np.log10(np.abs(x).max()), 2)
    print(i, u["speaker"], round(u["dur"], 2), u["peak_db"], u["text"][:50], flush=True)
json.dump(units, open(f"{HERE}/units.json", "w"), indent=1, ensure_ascii=False)
