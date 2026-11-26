#!/usr/bin/env python3
"""kuchisake-onna v4 voice units. Parses `>` lines of ../script.md (parenthetical notes NOT spoken), builds units.json.
Narrator audio: make_narrator_kokoro.py (Kokoro am_onyx 0.6 + bm_george 0.4, speed 1.2, voice_fx deep).
Kuchisake ("Am I pretty?", "Even now?") and wife ("Am I pretty... now?" whisper + faint Kuchisake layer): multilayer clips cached in char_cache/
(edge-tts Aria/Jenny + rubberband layers, built earlier). Kenji ("Pomade." x3): adult male, Kokoro am_michael, clean (v5: no vibrato/rubberband), each repeat louder by level + slightly higher."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f"{HERE}/../../..")
CL = f"{HERE}/clips"; CC = f"{HERE}/char_cache"; os.makedirs(CL, exist_ok=True)
ANCH = {"Answer wrong": 0.35, "Legend says": 3.3}
items = []; started = False
for line in open(f"{HERE}/../script.md", encoding="utf-8"):
    if line.startswith("## STORY"): started = True
    if line.startswith("### Đếm"): break
    if started and line.startswith(">"):
        raw = line.lstrip("> ").strip()
        body = re.sub(r"\([^)]*\)\s*", "", raw).replace("*", "").replace("…", "...").strip()
        quoted = body.startswith('"'); body = body.replace('"', "").strip()
        if not body: continue
        spk = "narrator"
        if quoted and "beautiful now" in body: spk = "husband"
        elif quoted and "pretty... now" in body: spk = "wife"
        elif quoted and body.lower().startswith("pomade"): spk = "kenji"
        elif quoted: spk = "kuchi"
        items.append((body, spk))
units = []
for t, spk in items:
    parts = [t] if spk in ("kuchi", "wife", "husband") else [p for p in re.split(r"(?<=[.?!])\s+", t) if p]
    for k, p in enumerate(parts): units.append({"text": p, "speaker": spk, "line_first": k == 0, "rep": k if spk == "kenji" else 0})
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
CW = json.load(open(f"{CC}/words.json")); kk = None
for i, u in enumerate(units):
    fx = f"{CL}/u_{i:02d}.wav"; spk = u["speaker"]
    if spk in ("kuchi", "wife"):
        key = "wife_now" if spk == "wife" else ("kuchi_pretty" if u["text"].startswith("Am I") else "kuchi_evennow")
        subprocess.run(["cp", f"{CC}/{key}.wav", fx], check=True); u["words"] = CW[key]
    elif spk == "husband":
        subprocess.run(["cp", f"{CC}/husband.wav", fx], check=True); u["words"] = CW["husband"]
    elif spk == "kenji":
        if kk is None:
            from kokoro_onnx import Kokoro
            c = os.path.expanduser("~/.cache/horror-short/kokoro"); kk = Kokoro(f"{c}/kokoro-v1.0.onnx", f"{c}/voices-v1.0.bin")
        r = u["rep"]; raw = f"{CL}/u_{i:02d}_raw.wav"
        # v5 (clean): NO vibrato / rubberband / limiter auto-level. Fear = faster + slightly higher (tape-style resample <= 7%), each repeat louder by LEVEL (peak -9/-6/-3.5 dBFS), punctuation for emphasis.
        a, sr = kk.create(["Pomade.", "Pomade!", "Pomade!!"][r], voice="am_michael", speed=[0.88, 0.95, 1.0][r], lang="en-us"); sf.write(raw, a, sr)
        k = [1.0, 1.035, 1.07][r]
        ff("-i", raw, "-af", f"aresample=48000,asetrate={int(48000*k)},aresample=48000,highpass=f=85,lowpass=f=9500,"
           f"acompressor=threshold=-26dB:ratio=5:attack=3:release=80:makeup=1,aecho=0.85:0.4:55|120:0.16|0.09,acompressor=threshold=-18dB:ratio=3:attack=1:release=40,alimiter=limit=0.9:level=disabled", "-ar", "48000", fx)
        x, s = sf.read(fx); x = x if x.ndim == 1 else x[:, 0]; idx = np.where(np.abs(x) > 0.005)[0]
        x = x[max(idx[0]-int(.02*s), 0): idx[-1]+int(.08*s)]
        pk = 10 ** ([-9.5, -5.8, -3.5][r] / 20); x = x / np.abs(x).max() * pk; n = int(0.01*s); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)   # exact peak, 10 ms fades
        x = np.concatenate([x, np.zeros(max(0, int([1.01, 1.084, 1.084][r]*s) - len(x)))])   # keep v4 clip length (timeline/music timings unchanged)
        sf.write(fx, x.astype(np.float32), s)
        u["words"] = [{"word": "Pomade", "start": 0.0, "end": len(x)/s}]
    else: u["words"] = []
    if spk != "narrator": u["dur"] = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", fx]))
    u["file"] = os.path.basename(fx)
    pre = [p for p in ANCH if u["text"].startswith(p)]
    u["anchor"] = ANCH[max(pre, key=len)] if pre and u["line_first"] else None
    print(i, spk, u["text"][:50], flush=True)
json.dump(units, open(f"{HERE}/units.json", "w"), indent=1, ensure_ascii=False)
