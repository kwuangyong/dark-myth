#!/usr/bin/env python3
"""glamr narrator: Kokoro offline, blend 0.6 am_onyx + 0.4 bm_george, en-US. Per-sentence raw clips -> clips/k_XX_raw.wav.
Whisper unit reuses the layered Glamr clip from old-edge (-3 dB). Writes units.json (consumed by post_voice.py)."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f"{HERE}/../../..")
SPEED = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0; FX = sys.argv[2] if len(sys.argv) > 2 else "deep"
CL = f"{HERE}/clips"; OLD = json.load(open(f"{HERE}/old-edge/units.json")); C = Path.home()/".cache/horror-short/kokoro"
k = Kokoro(str(C/"kokoro-v1.0.onnx"), str(C/"voices-v1.0.bin"))
voice = (0.6*k.get_voice_style("am_onyx") + 0.4*k.get_voice_style("bm_george")).astype(np.float32)
units = []
for i, o in enumerate(OLD):
    u = {"text": o["text"], "speaker": o["speaker"], "line_first": o["line_first"], "anchor": o["anchor"]}
    raw = f"{CL}/k_{i:02d}_raw.wav"; out = f"{CL}/k_{i:02d}.wav"
    if o["speaker"] == "whisper":
        subprocess.run(["ffmpeg","-v","error","-y","-i",f"{HERE}/old-edge/clips/{o['file']}","-af","volume=-3dB",out], check=True); u["words"] = o["words"]
    else:
        a, sr = k.create(o["text"], voice=voice, speed=SPEED, lang="en-us")
        idx = np.where(np.abs(a) > 0.01)[0]; a = a[max(idx[0]-int(.02*sr),0): idx[-1]+int(.08*sr)]; sf.write(raw, a, sr)
        if FX == "none": subprocess.run(["cp", raw, out], check=True)
        elif FX == "light":  # blend already deep: -1 st, same EQ/comp/room as 'deep', no slow-down
            af = "aresample=44100,rubberband=pitch=0.9439:formant=preserved,highpass=f=55,equalizer=f=110:t=q:w=1:g=3,equalizer=f=350:t=q:w=1.2:g=-3,equalizer=f=3200:t=q:w=1:g=2,lowpass=f=12500,acompressor=threshold=-22dB:ratio=4:attack=8:release=120:makeup=4,aecho=0.85:0.6:35|60:0.18|0.10,alimiter=limit=0.89"
            subprocess.run(["ffmpeg","-v","error","-y","-i",raw,"-af",af,"-ar","48000",out], check=True)
        else: subprocess.run(["bash", f"{ROOT}/tools/voice_fx.sh", raw, out, FX], check=True)
    d = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",out]))
    if o["speaker"] != "whisper":  # word times: faster-whisper on final clip
        from faster_whisper import WhisperModel
        global_m = globals().setdefault("_m", WhisperModel("base.en", device="cpu", compute_type="int8"))
        segs, _ = global_m.transcribe(np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",out,"-f","f32le","-ac","1","-ar","16000","pipe:1"],capture_output=True,check=True).stdout,dtype=np.float32), word_timestamps=True, language="en")
        ww = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
        toks = o["text"].replace("-", " ").split()
        if len(ww) == len(toks): u["words"] = [{"word": t, "start": w[1], "end": w[2]} for t, w in zip(toks, ww)]
        else:  # fallback: spread by char length
            L = np.array([len(t)+1 for t in toks], float); c = np.concatenate([[0], np.cumsum(L)])/L.sum()*d
            u["words"] = [{"word": t, "start": float(c[j]), "end": float(c[j+1])} for j, t in enumerate(toks)]; print("fallback words", i)
    u.update(file=os.path.basename(out), dur=d); units.append(u); print(i, round(d,2), o["text"][:40], flush=True)
json.dump(units, open(f"{HERE}/units.json","w"), indent=1, ensure_ascii=False)
