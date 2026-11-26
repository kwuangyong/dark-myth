#!/usr/bin/env python3
"""Place clips (a line never starts before its anchor; gap 0.30-0.35 s) -> voice_dark.wav, words.json (per-word marks), sections.json."""
import json, os, subprocess
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000
U = json.load(open(f"{H}/units.json"))
def load(p):
    r = subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"pipe:1"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32)
BONUS = {"Japan": 0.5, "Others say": 0.35, "That autumn": 0.4, "Then a tall": 0.5, "Cornered": 0.2, "She flinched": 0.15, "Safe": 0.25, "But she never": 0.15, "Say no": 0.1}   # scene-change breaths
out = np.zeros(int(130*SR), np.float32); words = []; sents = []; prev_end = None
for u in U:
    x = load(f"{H}/clips/{u['file']}"); sp = u["speaker"]
    if prev_end is None: start = u["anchor"] or 0.0
    else:
        gap = {"narrator": 0.32, "kuchi": 0.38, "kenji": 0.24, "wife": 0.6, "husband": 0.45}[sp]     # mom: heartbeat stops, ~0.6 s silence before the whisper
        if sp == "kenji" and not u["line_first"]: gap = 0.2
        for pre, b in BONUS.items():
            if u["text"].startswith(pre): gap += b
        start = prev_end + gap
        if u["anchor"] is not None: start = max(start, u["anchor"])
    out[int(start*SR): int(start*SR)+len(x)] += x
    for w in u["words"]:
        words.append({"word": w["word"], "start": round(start+w["start"], 3), "end": round(start+w["end"], 3), "speaker": sp})
    sents.append({"speaker": sp, "text": u["text"], "start": round(start, 2), "end": round(start+len(x)/SR, 2), "anchor": u["anchor"]})
    prev_end = start + len(x)/SR
end = prev_end + 0.5
out = out[: int(end*SR)]
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","pipe:0","-af","alimiter=limit=0.89:level=disabled","voice_dark.wav"], input=out.tobytes(), check=True, cwd=H)
json.dump(words, open(f"{H}/words.json","w"), ensure_ascii=False, indent=1)
json.dump({"duration": end, "sentences": sents}, open(f"{H}/sections.json","w"), indent=1)
for s in sents: print(f"{s['start']:6.2f}-{s['end']:6.2f} late {0 if s['anchor'] is None else s['start']-s['anchor']:5.2f} {s['speaker']:9s} {s['text'][:48]}")
print("voice_dark", round(end,2))
