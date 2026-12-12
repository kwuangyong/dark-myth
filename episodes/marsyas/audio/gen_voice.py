#!/usr/bin/env python3
"""marsyas voice: per-sentence Kokoro clips (edge-tts blocked) -> deep fx -> clips/u_NN.wav + units.json.
Usage: python3 gen_voice.py [--speed 1.0]"""
import json, os, subprocess, argparse, sys
import numpy as np, soundfile as sf
from pathlib import Path
ap = argparse.ArgumentParser(); ap.add_argument("--speed", type=float, default=1.0); ap.add_argument("--sent", type=float, default=0.30); ap.add_argument("--comma", type=float, default=0.12); a = ap.parse_args(); SENT=a.sent; COMMA=a.comma
H = Path(__file__).resolve().parent; ROOT = H.parents[2]; CL = H/"clips"
sys.path.insert(0, str(ROOT/"tools"))
from tts_kokoro import resolve_voice, DEFAULT_CACHE
from kokoro_onnx import Kokoro
# (text, scenes [(scene, first_word_index or 0)], silent_after seconds [(scene, dur)], kind)
U = [
 ("He lost a music contest.", [(1,0)], [], "n"),
 ("The prize was his skin.", [(2,0)], [], "n"),
 ("Marsyas was a satyr who found the flute Athena threw away.", [(3,0)], [], "n"),
 ("She hated how it twisted her face.", [(4,0)], [], "n"),
 ("So he grew proud, and challenged Apollo himself.", [(5,0),(6,5)], [], "n"),
 ("But first, they made a deal: the winner may do anything he likes to the loser.", [(7,0),(8,6)], [(9,1.2)], "n"),
 ("Marsyas nodded, without a second thought.", [(10,0)], [], "n"),
 ("The Muses judged. Neither could win.", [(11,0)], [(12,1.1),(13,1.1),(14,1.2)], "n"),
 ("But Apollo turned his lyre upside down, played the same tune, and told Marsyas to do the same.", [(15,0),(16,7),(17,12)], [], "n"),
 ("Marsyas tried, but a flute cannot turn.", [(18,0),(19,3)], [], "n"),
 ("No note came out.", [(20,0)], [], "n"),
 ("Apollo did not even blink.", [(21,0)], [], "n"),
 ("The Muses named Apollo the winner.", [(22,0)], [], "n"),
 ("So Apollo collected on the deal.", [(23,0)], [(24,2.0)], "n"),
 ("They hung him from a pine tree.", [(25,0)], [], "n"),
 ("The wall kept only a shadow.", [(26,0)], [], "n"),
 ("His mourners' tears became a river.", [(27,0),(28,3)], [], "n"),
 ("At dawn, it runs quiet and clear.", [(29,0),(30,3)], [], "n"),
 ("But in the cave where it begins, a skin still hangs.", [(31,0)], [], "n"),
 ("It sways, with no wind.", [(32,0),(33,3)], [(34,1.8)], "n"),
 ("Play it right side up.", [(35,0)], [], "w"),
 ("Would you take the bet? Comment.", [(36,0)], [], "n"),
]
# v2 FX: no pitch shift, no saturation. gentle EQ, de-ess, 2:1 comp, tiny room.
FX_N = "aresample=48000,highpass=f=70,equalizer=f=200:t=q:w=1:g=1.5,equalizer=f=3000:t=q:w=1:g=-2,deesser=i=0.4:f=0.5,acompressor=threshold=-20dB:ratio=2:attack=15:release=150:makeup=2,aecho=0.9:0.5:28:0.10,lowpass=f=9500,alimiter=limit=0.89"
# whisper: cold = slight pitch down (formant kept), thin low end, softer top, short echo; no 6 kHz boost
FX_W = "aresample=48000,rubberband=pitch=0.944:formant=preserved,highpass=f=130,equalizer=f=3500:t=q:w=1:g=-3,deesser=i=0.4:f=0.5,acompressor=threshold=-22dB:ratio=2:attack=15:release=150:makeup=3,aecho=0.8:0.6:70|140:0.22|0.12,lowpass=f=8500,alimiter=limit=0.89"
k = Kokoro(str(DEFAULT_CACHE/"kokoro-v1.0.onnx"), str(DEFAULT_CACHE/"voices-v1.0.bin"))
vn = resolve_voice(k, "bm_lewis"); vw = resolve_voice(k, "bm_george")
for i,(t,sc,sil,kind) in enumerate(U):
    voice, sp = (vn, a.speed) if kind=="n" else (vw, 0.85)
    # edge-tts pause logic: split on sentence ends so inner gap is ~0.3 s
    parts = [p for p in __import__("re").split(r"(?<=[.?!])\s+", t) if p]; segs=[]
    for j,p in enumerate(parts):
        # v2: short natural pause at commas/colons by synthesising phrase by phrase
        ph = [q for q in __import__("re").split(r"(?<=[,:])\s+", p) if q]
        for m,q in enumerate(ph):
            x,sr = k.create(q, voice=voice, speed=sp, lang="en-us"); segs.append(x)
            if m<len(ph)-1: segs.append(np.zeros(int(sr*COMMA),np.float32))
        if j<len(parts)-1: segs.append(np.zeros(int(sr*SENT),np.float32))
    x = np.concatenate(segs); raw = CL/f"u_{i:02d}_raw.wav"; sf.write(raw, x, sr)
    out = CL/f"u_{i:02d}.wav"
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(raw),"-af", FX_N if kind=="n" else FX_W, "-ar","48000",str(out)], check=True)
    print(i, kind, t[:40], round(len(x)/sr,2), flush=True)
json.dump([dict(text=t,scenes=sc,silent=sil,kind=kind,file=f"clips/u_{i:02d}.wav") for i,(t,sc,sil,kind) in enumerate(U)], open(H/"units.json","w"), indent=1)
