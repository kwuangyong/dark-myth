#!/usr/bin/env python3
"""Place clips -> narration.wav, words.json (syllable-weighted inside each clip, split at inner pauses; no ASR available offline),
scenes-timing.json, captions-script.md."""
import json, re, subprocess
from pathlib import Path
import numpy as np
H = Path(__file__).resolve().parent; SR = 48000
U = json.load(open(H/"units.json"))
def load(p):
    r = subprocess.run(["ffmpeg","-v","error","-i",str(p),"-f","f32le","-ac","1","-ar",str(SR),"pipe:1"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32)
def syl(w):
    n = len(re.findall(r"[aeiouy]+", w.lower())); return max(n, 1)
out = np.zeros(int(120*SR), np.float32); words = []; units = []; scenes = {}
t = 0.30; GAP = 0.32; LEAD = 0.08
for ui, u in enumerate(U):
    x = load(H/u["file"]); idx = np.where(np.abs(x) > 0.008)[0]
    a0, a1 = max(idx[0]-int(.02*SR), 0), min(idx[-1]+int(.12*SR), len(x)); x = x[a0:a1]
    # clip start = t. speech extents inside clip
    env = np.convolve(np.abs(x), np.ones(int(.02*SR))/int(.02*SR), "same") > 0.006
    # inner silences >=0.18 s -> sub-spans
    spans = []; s = None; gap = 0
    for i, v in enumerate(env):
        if v:
            if s is None: s = i
            gap = 0
        elif s is not None:
            gap += 1
            if gap > .18*SR: spans.append((s, i-gap)); s = None
    if s is not None: spans.append((s, len(x)-1))
    # words by sentence parts
    toks = u["text"].split(); sents = re.split(r"(?<=[.?!])\s+", u["text"]); wi = 0; groups = []
    for sp in sents: n = len(sp.split()); groups.append(toks[wi:wi+n]); wi += n
    if len(spans) >= len(groups) and len(groups) > 1: spans = [(spans[0][0], spans[0][1])] + spans[1:]
    if len(groups) > 1 and len(spans) >= len(groups):
        # merge spans to len(groups) by keeping the longest gaps
        while len(spans) > len(groups):
            gaps = [spans[i+1][0]-spans[i][1] for i in range(len(spans)-1)]; j = int(np.argmin(gaps)); spans[j:j+2] = [(spans[j][0], spans[j+1][1])]
    else: groups = [toks]; spans = [(spans[0][0], spans[-1][1])]
    uw = []
    for g, (s0, s1) in zip(groups, spans):
        wts = [syl(w)+0.5+(0.9 if re.search(r"[,:]$", w) else 0) for w in g]; tot = sum(wts); c = s0
        for w, wt in zip(g, wts):
            d = (s1-s0)*wt/tot; uw.append((w, t+c/SR, t+(c+d)/SR)); c += d
    if u["kind"] == "w": x = x*0.7
    out[int(t*SR): int(t*SR)+len(x)] += x
    for w, b, e in uw: words.append({"word": w, "start": round(b, 3), "end": round(e, 3), "speaker": "whisper" if u["kind"] == "w" else "narrator"})
    sp0 = t + spans[0][0]/SR; sp1 = t + spans[-1][1]/SR
    units.append({"text": u["text"], "kind": u["kind"], "start": round(sp0, 3), "end": round(sp1, 3)})
    for k, (sc, wix) in enumerate(u["scenes"]):
        scenes[sc] = round(sp0 - LEAD if k == 0 else uw[wix][1] - 0.04, 3)
    cur = sp1 + 0.2
    for sc, d in u["silent"]: scenes[sc] = round(cur, 3); cur += d
    nxt = (cur + 0.15) if u["silent"] else (sp1 + GAP)
    if ui+1 < len(U) and U[ui+1]["kind"] == "w": nxt = max(nxt, sp1 + 0.2 + 0.45)  # room for hard music cut
    t = nxt - spans[0][0]/SR if False else nxt - (0)   # next clip start (clip lead ~0.02 s)
scenes[1] = 0.0
end_voice = max(w["end"] for w in words); total = round(end_voice + 0.8, 2)
sc_list = []; keys = sorted(scenes)
for i, k in enumerate(keys): sc_list.append({"scene": k, "start": scenes[k], "end": scenes[keys[i+1]] if i+1 < len(keys) else total})
nar = out[: int(total*SR)]
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","pipe:0","-af","alimiter=limit=0.89",str(H/"narration.wav")], input=nar.tobytes(), check=True)
json.dump(words, open(H/"words.json","w"), indent=1)
whisper = [u for u in units if u["kind"] == "w"][0]
json.dump({"duration": total, "scenes": sc_list, "sentences": units, "whisper_start": whisper["start"],
           "cues": {"hook_stinger": 0.0, "rule_stinger": scenes[8], "turn_stinger": scenes[24], "reveal_stinger": scenes[34]},
           "note": "word times are syllable-weighted inside each TTS clip (no ASR offline); scene starts anchor on clip/word starts, error ~+-0.1 s"}, open(H/"scenes-timing.json","w"), indent=1)
# captions script: narration only
lines = ["## captions"] + ["> " + re.sub(r"\s*\(thì thầm\)", "", l) for l in []]
src = (H.parent/"script.md").read_text(encoding="utf-8").splitlines()
cap = ["## s"]
for l in src:
    if l.startswith("> ") and not re.match(r">\s*\[(SHOT|ANIM|FX)\]", l):
        c = re.sub(r"\([^)]*\)\s*", "", l[2:]).strip()
        if c and not c.startswith("["): cap.append("> " + c)
(H/"captions-script.md").write_text("\n".join(cap)+"\n", encoding="utf-8")
for s in sc_list: print(s)
print("total", total)
