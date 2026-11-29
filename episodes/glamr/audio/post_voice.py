#!/usr/bin/env python3
import json, os, subprocess
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; U = json.load(open(f"{H}/units.json"))
def load(p): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"pipe:1"], capture_output=True, check=True).stdout, dtype=np.float32)
out = np.zeros(int(100*SR), np.float32); words = []; sents = []; prev = None
for u in U:
    x = load(f"{H}/clips/{u['file']}"); gap = 0.32
    s = (prev + gap) if prev is not None else 0.0
    if u["anchor"] is not None: s = max(s, u["anchor"]) if prev is not None else u["anchor"]
    if u["speaker"] == "whisper": s = max(s, prev + 0.9)   # beat of silence after music cut
    out[int(s*SR): int(s*SR)+len(x)] += x
    for w in u["words"]: words.append({"word": w["word"], "start": round(s+w["start"],3), "end": round(s+w["end"],3), "speaker": u["speaker"]})
    sents.append({"speaker": u["speaker"], "text": u["text"], "start": round(s,2), "end": round(s+len(x)/SR,2), "anchor": u["anchor"]}); prev = s+len(x)/SR
end = prev + 0.5
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","pipe:0","-af","alimiter=limit=0.89","narration.wav"], input=out[:int(end*SR)].tobytes(), check=True, cwd=H)
json.dump(words, open(f"{H}/words.json","w"), ensure_ascii=False, indent=1)
json.dump({"duration": end, "sentences": sents}, open(f"{H}/sections.json","w"), indent=1, ensure_ascii=False)
for s in sents: print(f"{s['start']:6.2f}-{s['end']:6.2f} anc {s['anchor']} {s['speaker'][:4]} {s['text'][:50]}")
print("narration", round(end,2))
