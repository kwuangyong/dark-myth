#!/usr/bin/env python3
"""Place clips (gap 0.30-0.35 s narrator; breaths at scene changes) -> voice_dark.wav, words.json, sections.json."""
import json, os, subprocess
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000
U = json.load(open(f"{H}/units.json"))
def load(p):
    r = subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"pipe:1"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32)
BONUS = {"In 1509": 0.3, "Then the Spanish": 0.35, "Legend says": 0.1, "Grief": 0.1, "Nineteenth": 0.2, "Everywhere": 0.3, "Today": 0.4, "His grandmother": 0.15,
         "Mateo only": 0.25, "Then, far": 0.35, "His engine": 0.15, "The cry called": 0.15, "His name": 0.12, "Wet footprints": 0.15, "The cry grew": 0.2,
         "Fainter.": 0.30, "And Mateo": 0.3, "Fainter meant": 0.35, "He stopped": 0.35, "He did not": 0.95, "Something cold": 0.2, "The cry faded": 0.45,
         "He reached": 0.35, "Safe": 0.25, "Then, from": 0.75, "Behind the": 0.2, "Would you": 0.2, "Comment": 0.05}
GAP = {"narrator": 0.32, "llorona_cry": 0.34, "llorona_whisper": 0.75}
LV = {"Fainter.": [0.95, 0.8]}   # successive "Fainter." quieter
out = np.zeros(int(150*SR), np.float32); words = []; sents = []; prev_end = None; fainter = 0
for u in U:
    x = load(f"{H}/clips/{u['file']}"); sp = u["speaker"]
    if u["text"] == "Fainter.": x = x*[0.85, 0.65][fainter]; fainter += 1
    if prev_end is None: start = 0.0
    else:
        gap = GAP[sp]
        if prev_sp == "llorona_cry" and sp == "narrator": gap = 0.5
        for pre, b in BONUS.items():
            if u["text"].startswith(pre): gap += b
        start = prev_end + gap
    out[int(start*SR): int(start*SR)+len(x)] += x
    for w in u["words"]:
        words.append({"word": w["word"], "start": round(start+w["start"], 3), "end": round(start+w["end"], 3), "speaker": sp})
    sents.append({"speaker": sp, "text": u["text"], "start": round(start, 2), "end": round(start+len(x)/SR, 2)})
    prev_end = start + len(x)/SR; prev_sp = sp
end = prev_end + 0.6
out = out[: int(end*SR)]
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","pipe:0","-af","alimiter=limit=0.89:level=disabled","voice_dark.wav"], input=out.tobytes(), check=True, cwd=H)
json.dump(words, open(f"{H}/words.json","w"), ensure_ascii=False, indent=1)
json.dump({"duration": end, "sentences": sents}, open(f"{H}/sections.json","w"), indent=1, ensure_ascii=False)
for s in sents: print(f"{s['start']:6.2f}-{s['end']:6.2f} {s['speaker']:15s} {s['text'][:50]}")
print("voice_dark", round(end,2), "words", len(words))
