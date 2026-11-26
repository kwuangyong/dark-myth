#!/usr/bin/env python3
"""kuchisake-onna v3 voice units. Parses `>` lines of ../script.md (parenthetical notes NOT spoken), builds units.json.
Narrator audio: make_narrator_kokoro.py (Kokoro am_onyx 0.6 + bm_george 0.4, speed 1.2, voice_fx deep).
Kuchisake ("Am I pretty?", "Even now?") and wife ("Am I pretty... now?" whisper + faint Kuchisake layer): multilayer clips cached in char_cache/
(edge-tts Aria/Jenny + rubberband layers, built earlier). Kenji ("Pomade." x3): adult male, Kokoro am_michael slowed, vibrato, each repeat louder + higher."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f"{HERE}/../../..")
CL = f"{HERE}/clips"; CC = f"{HERE}/char_cache"; os.makedirs(CL, exist_ok=True)
ANCH = {"Answer wrong": 0.35, "Japan": 3.0, "A Gifu": 3.7, "Kenji laughed": 8.9, "That night": 14.0, "Earlier": 15.1, "Then a tall": 22.2,
        "Am I pretty?": 26.0, "Say no": 27.6, "Say yes, and": 30.6, "Even now": 31.7, "Say yes again": 33.1, "Kenji ran": 34.4,
        "Then the fluorescent": 41.2, "And from": 44.8, "Cornered": 48.3, "Pomade": 51.1, "She flinched": 52.7,
        "He ran home": 56.8, "Safe": 59.4, "But she": 60.8, "Am I pretty... now": 62.6, "What would": 64.8}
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
        if quoted and "pretty... now" in body: spk = "wife"
        elif quoted and body.lower().startswith("pomade"): spk = "kenji"
        elif quoted: spk = "kuchi"
        items.append((body, spk))
units = []
for t, spk in items:
    parts = [t] if spk in ("kuchi", "wife") else [p for p in re.split(r"(?<=[.?!])\s+", t) if p]
    for k, p in enumerate(parts): units.append({"text": p, "speaker": spk, "line_first": k == 0, "rep": k if spk == "kenji" else 0})
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
CW = json.load(open(f"{CC}/words.json")); kk = None
for i, u in enumerate(units):
    fx = f"{CL}/u_{i:02d}.wav"; spk = u["speaker"]
    if spk in ("kuchi", "wife"):
        key = "wife_now" if spk == "wife" else ("kuchi_pretty" if u["text"].startswith("Am I") else "kuchi_evennow")
        subprocess.run(["cp", f"{CC}/{key}.wav", fx], check=True); u["words"] = CW[key]
    elif spk == "kenji":
        if kk is None:
            from kokoro_onnx import Kokoro
            c = os.path.expanduser("~/.cache/horror-short/kokoro"); kk = Kokoro(f"{c}/kokoro-v1.0.onnx", f"{c}/voices-v1.0.bin")
        r = u["rep"]; raw = f"{CL}/u_{i:02d}_raw.wav"
        a, sr = kk.create("Pomade.", voice="am_michael", speed=0.85, lang="en-us"); sf.write(raw, a, sr)
        p = 1.0 + 0.045*r; v = 1.1 + 0.9*r
        ff("-i", raw, "-af", f"aresample=48000,rubberband=pitch={p}:formant=preserved,vibrato=f=6.5:d={0.12+0.05*r},highpass=f=90,"
           f"acompressor=threshold=-24dB:ratio=3:makeup=4,aecho=0.8:0.5:60:{0.10+0.04*r},volume={v},alimiter=limit=0.85", "-ar", "48000", fx)
        x, s = sf.read(fx); x = x if x.ndim == 1 else x[:, 0]; idx = np.where(np.abs(x) > 0.01)[0]
        x = x[max(idx[0]-int(.02*s), 0): idx[-1]+int(.08*s)]; sf.write(fx, x.astype(np.float32), s)
        u["words"] = [{"word": "Pomade", "start": 0.0, "end": len(x)/s}]
    else: u["words"] = []
    if spk != "narrator": u["dur"] = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", fx]))
    u["file"] = os.path.basename(fx)
    pre = [p for p in ANCH if u["text"].startswith(p)]
    u["anchor"] = ANCH[max(pre, key=len)] if pre and u["line_first"] else None
    print(i, spk, u["text"][:50], flush=True)
json.dump(units, open(f"{HERE}/units.json", "w"), indent=1, ensure_ascii=False)
