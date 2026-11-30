#!/usr/bin/env python3
"""Place clips sequentially (gap 0.30-0.35 s + per-unit breath) -> voice_dark.wav; words via faster-whisper (tiny.en, script text substituted when counts match) -> words.json, sections.json."""
import json, os, re, subprocess
import numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000
U = json.load(open(f"{H}/units.json"))
def load(p):
    r = subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"pipe:1"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32)
out = np.zeros(int(100*SR), np.float32); sents = []; prev_end = None; clips = []
for u in U:
    x = load(f"{H}/{u['file']}") * (0.7 if u["speaker"] == "famine" else 1.0)
    start = 0.15 if prev_end is None else prev_end + 0.33 + u["gap"]
    out[int(start*SR): int(start*SR)+len(x)] += x; prev_end = start + len(x)/SR
    sents.append({"id": u["id"], "speaker": u["speaker"], "text": u["text"], "start": round(start, 3), "end": round(prev_end, 3), "anchor": u["anchor"]})
    clips.append((start, x, u))
end = prev_end + 1.3
out = out[: int(end*SR)]
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","pipe:0","-af","alimiter=limit=0.89:level=disabled","voice_dark.wav"], input=out.tobytes(), check=True, cwd=H)
# word marks per clip
from faster_whisper import WhisperModel
M = WhisperModel("tiny.en", compute_type="int8")
words = []
def syl(w): return max(1, len(re.findall(r"[aeiouy]+", w.lower())))
for start, x, u in clips:
    from scipy.signal import resample_poly
    x16 = resample_poly(x, 1, 3).astype(np.float32)
    segs, _ = M.transcribe(x16, language="en", word_timestamps=True, vad_filter=False, initial_prompt=u["text"], condition_on_previous_text=False)
    ww = [w for s in segs for w in (s.words or [])]
    toks = u["text"].split()
    if len(ww) == len(toks) and all(w.end-w.start >= 0.05 for w in ww if len(w.word.strip()) > 3): ts = [(w.start, w.end) for w in ww]
    else:   # fallback: spread over speech span by syllables
        idx = np.where(np.abs(x) > 0.01)[0]; a, b = idx[0]/SR, idx[-1]/SR; W = np.array([syl(t) for t in toks], float); cum = np.concatenate([[0], np.cumsum(W)])/W.sum()*(b-a)+a
        ts = [(cum[i], cum[i+1]) for i in range(len(toks))]; print("fallback", u["id"], len(ww), len(toks))
    for t, (a, b) in zip(toks, ts): words.append({"word": re.sub(r"[.,;!?:\"]+$", "", t), "start": round(start+a, 3), "end": round(start+b, 3), "speaker": u["speaker"]})
json.dump(words, open(f"{H}/words.json","w"), ensure_ascii=False, indent=1)
json.dump({"duration": end, "sentences": sents}, open(f"{H}/sections.json","w"), indent=1)
for s in sents: print(f"{s['start']:6.2f}-{s['end']:6.2f} (script {s['anchor']:5.1f}) {s['speaker']:8s} {s['text'][:50]}")
print("voice_dark", round(end,2))
