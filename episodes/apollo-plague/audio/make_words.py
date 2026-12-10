#!/usr/bin/env python3
"""words.json without Whisper (huggingface.co blocked by proxy): per-sentence clip, energy segmentation + syllable-weighted spread
(same method as kuchisake-onna). Sentence start/end are exact (from clips); inner word marks are +-~0.08 s."""
import json, re, os
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
U = json.load(open(f"{HERE}/units.json")); out = []
def syl(w): return max(1, len(re.findall(r"[aeiouy]+", w.lower())) - (1 if re.search(r"[^aeiouy]e$", w.lower()) else 0))
for u in U:
    x, sr = sf.read(f"{HERE}/clips/u_{u['n']:02d}.wav"); x = x if x.ndim == 1 else x[:, 0]
    hop = int(.01*sr); e = np.array([np.abs(x[i:i+hop]).max() for i in range(0, len(x)-hop, hop)])
    on = e > 0.02; segs = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]: j += 1
            segs.append([i*.01, j*.01]); i = j
        else: i += 1
    m = []
    for s in segs:
        if m and s[0]-m[-1][1] < 0.12: m[-1][1] = s[1]
        else: m.append(s)
    words = u["text"].replace("*", "").split()
    W = [syl(re.sub(r"[^\w']", "", w) or w) + (0.8 if re.search(r"[,.?]$", w) else 0) * 0 for w in words]
    tot = sum(b-a for a, b in m); cum = np.cumsum([0]+W)/sum(W)*tot
    def real(tt):
        for a, b in m:
            if tt <= b-a+1e-9: return a+tt
            tt -= b-a
        return m[-1][1]
    for w, a, b in zip(words, cum[:-1], cum[1:]):
        out.append({"word": re.sub(r"[.,?!]+$", "", w).replace('"', ""), "start": round(u["start"]+real(a), 3), "end": round(u["start"]+real(b), 3), "sent": u["n"]})
json.dump(out, open(f"{HERE}/words.json", "w"), indent=1, ensure_ascii=False)
print(len(out), "words")
