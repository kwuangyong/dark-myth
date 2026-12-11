#!/usr/bin/env python3
"""Place clips -> voice_dark.wav, words.json, sections.json (incl. marks for music/cues). Gaps 0.28 s + scene breaths + deliberate silences (META)."""
import json, os, subprocess
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000
U = json.load(open(f"{H}/units.json"))
def load(p):
    r = subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"pipe:1"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32)
# extra pause BEFORE a unit starting with... (scene-change breaths + planned beats)
BONUS = {"Because he had": 0.0, "His father": 0.12, "Later, Apollodorus": 0.35, "So Zeus married": 0.4, "But Earth": 0.25, "So Zeus deceived": 0.2,
         "He swallowed her": 0.15, "The woman who": 0.22, "Hesiod wrote": 0.3, "He had become": 0.55, "But no one": 0.5, "Soon, inside": 0.2, "If Hesiod": 0.3,
         "So at the birth": 0.4, "Athena leapt": 1.45,        # META: 76.9-78.3 s silence (drone only) then crash at 78.35
         "She gave": 0.12, "He had swallowed": 0.3, "And the son": 0.55, "At the feast": 0.6, "But the wine": 0.35, "No ancient": 0.4,
         "Not": 1.0,                                         # META: 99.8-100.8 s full silence, eye stinger at 100.3
         "Monster": 0.55}
ANCH = {"Zeus had one rule": 0.1, "So he ate": 2.95, "Because he had": 4.9}                   # hook J-cut
out = np.zeros(int(150*SR), np.float32); words = []; sents = []; prev_end = None
for u in U:
    x = load(f"{H}/clips/{u['file']}"); sp = u["speaker"]
    if prev_end is None: start = 0.1
    else:
        gap = 0.28 if u["line_first"] else 0.2
        if u["text"].startswith("Devising"): gap = 0.35
        for pre, b in BONUS.items():
            if u["text"].startswith(pre): gap += b
        start = prev_end + gap
    for pre, a in ANCH.items():
        if u["text"].startswith(pre): start = max(start, a)
    out[int(start*SR): int(start*SR)+len(x)] += x
    for w in u["words"]: words.append({"word": w["word"], "start": round(start+w["start"], 3), "end": round(start+w["end"], 3), "speaker": sp})
    sents.append({"speaker": sp, "text": u["text"], "start": round(start, 2), "end": round(start+len(x)/SR, 2), "peak_db": u["peak_db"]})
    prev_end = start + len(x)/SR
end = prev_end + 0.9
out = out[: int(end*SR)]
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","pipe:0","-af","alimiter=limit=0.89:level=disabled","voice_dark.wav"], input=out.tobytes(), check=True, cwd=H)
json.dump(words, open(f"{H}/words.json","w"), ensure_ascii=False, indent=1)
S = {s["text"]: s for s in sents}
def st(p, n=0): return [s for s in sents if s["text"].startswith(p)][n]
def wd(w, after=0.0): return [x for x in words if x["word"].lower() == w and x["start"] >= after][0]
mk = {"hook": 0.0, "snap": st("So he ate")["start"], "rule_end": st("Zeus had one rule")["end"], "cronus": st("Because he had")["start"], "apollodorus": st("Later")["start"],
      "married": st("So Zeus married")["start"], "warned": st("But Earth")["start"], "swallow_her": st("He swallowed her")["start"], "hesiod_wrote": st("Hesiod wrote")["start"],
      "father": st("He had become")["start"], "dared": st("But no one")["start"], "hammer": wd("hammer", st("Soon, inside")["start"])["start"],
      "hatchet_sentence": st("So at the birth")["start"], "hatchet_end": st("So at the birth")["end"], "crash": st("Athena leapt")["start"] - 0.15, "athena": st("Athena leapt")["start"],
      "son": st("And the son")["start"], "feast": st("At the feast")["start"], "wine": st("But the wine")["start"], "music_cut": st("But the wine")["start"] - 0.35,
      "source_says": st("No ancient")["start"], "silence_end": st("Not")["start"], "eye_open": st("Not")["start"] - 0.5, "whisper": st("Not")["start"], "cta": st("Monster")["start"]}
json.dump({"duration": round(end, 2), "marks": {a: round(b, 2) for a, b in mk.items()}, "sentences": sents}, open(f"{H}/sections.json","w"), indent=1)
for s in sents: print(f"{s['start']:7.2f}-{s['end']:7.2f} {s['peak_db']:6.1f} {s['speaker']:8s} {s['text'][:50]}")
print("voice_dark", round(end,2)); print(mk)
