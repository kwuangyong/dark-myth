#!/usr/bin/env python3
"""glamr voice: per-sentence clips. Narrator edge-tts Christopher +12% -10Hz -> voice_fx deep; whisper = layered Glamr voice.
Places clips on shot anchors (gap 0.32 s; never before anchor) -> voice_dark.wav, words.json, sections.json. Skips (story)/(saga)/(whisper) notes in TTS."""
import asyncio, json, os, re, subprocess
import numpy as np, edge_tts
HERE = os.path.dirname(os.path.abspath(__file__)); SCRIPT = f"{HERE}/../script.md"; ROOT = os.path.abspath(f"{HERE}/../../..")
CL = f"{HERE}/clips"; os.makedirs(CL, exist_ok=True); SR = 24000; PROXY = os.environ.get("HTTPS_PROXY")
# anchor = shot start (line never starts before it)
ANCH = {"He killed": 0.25, "Iceland": 4.8, "His hair": 11.2, "He rose": 17.2, "The rule": 21.6, "Cattle": 24.8, "Then Grettir": 29.6,
        "Glámr bent": 35.2, "Outside": 40.0, "Glámr glared": 42.8, "His strength": 45.2, "Glámr cursed": 48.4, "Still,": 52.8,
        "Years later": 57.2, "But the fire": 60.4, "I am still": 62.3, "Would you": 64.4}
items = []; txt = open(SCRIPT, encoding="utf-8").read().split("### Đếm từ")[0]
for line in txt.splitlines():
    if not line.startswith(">"): continue
    raw = line.lstrip("> ").strip(); notes = " ".join(re.findall(r"\(([^)]*)\)", raw)).lower()
    body = re.sub(r"\([^)]*\)\s*", "", raw).replace("*", "").replace('"', "").strip()
    if body: items.append((body, "whisper" if "whisper" in notes else "narrator"))
units = []
for t, spk in items:
    first = True
    for p in re.split(r"(?<=[.?!])\s+", t):
        if p: units.append({"text": p, "speaker": spk, "line_first": first}); first = False
async def synth(text, spk):
    v, r, p = ("en-US-ChristopherNeural", "+12%", "-10Hz") if spk == "narrator" else ("en-US-ChristopherNeural", "-22%", "-20Hz")
    c = edge_tts.Communicate(text, v, rate=r, pitch=p, boundary="WordBoundary", proxy=PROXY)
    audio = b""; wb = []
    async for ch in c.stream():
        if ch["type"] == "audio": audio += ch["data"]
        elif ch["type"] == "WordBoundary": wb.append((ch["text"], ch["offset"]/1e7, (ch["offset"]+ch["duration"])/1e7))
    return audio, wb
def decode(b):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","pipe:0","-f","f32le","-ac","1","-ar",str(SR),"pipe:1"], input=b, capture_output=True, check=True).stdout, dtype=np.float32)
def trim(x):
    idx = np.where(np.abs(x) > 0.01)[0]; s0 = max(idx[0]-int(.02*SR), 0); return x[s0: idx[-1]+int(.08*SR)], s0/SR
def wr(path, x): subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","pipe:0","-b:a","192k",path], input=x.tobytes(), check=True)
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
def ff(*a): subprocess.run(["ffmpeg","-v","error","-y",*a], check=True)
def fx(spk, raw, out):
    if spk == "narrator": subprocess.run(["bash", f"{ROOT}/tools/voice_fx.sh", raw, out, "deep"], check=True)
    else:  # Glamr multi-layer whisper: main -4st breathy, +35ms airy layer, hiss layer, -9st shadow, cold echo
        ff("-i", raw, "-filter_complex",
           "[0:a]aresample=48000,asplit=4[a][b][c][e];"
           "[a]rubberband=pitch=0.794:formant=preserved,highpass=f=110,equalizer=f=5500:t=q:w=1:g=5,acompressor=threshold=-26dB:ratio=3:makeup=5[l0];"
           "[b]rubberband=pitch=0.92,highpass=f=2400,adelay=35:all=1,volume=0.9[l1];"
           "[c]highpass=f=5200,acrusher=bits=7:mix=0.3,adelay=20:all=1,volume=1.4[l2];"
           "[e]rubberband=pitch=0.6,lowpass=f=900,adelay=15:all=1,volume=0.7[l3];"
           "[l0][l1][l2][l3]amix=inputs=4:normalize=0:duration=first,aecho=0.8:0.7:90|170:0.3|0.18,volume=2.2,alimiter=limit=0.85", "-ar", "48000", out)
async def main():
    for i, u in enumerate(units):
        raw = f"{CL}/u_{i:02d}_raw.mp3"; o = f"{CL}/u_{i:02d}.wav"
        audio, wb = await synth(u["text"], u["speaker"]); x, lead = trim(decode(audio)); wr(raw, x); fx(u["speaker"], raw, o)
        k = dur(o)/(len(x)/SR); u.update(file=os.path.basename(o), dur=dur(o), words=[{"word": w, "start": max(b-lead,0)*k, "end": max(e-lead,0)*k} for w,b,e in wb])
        pre = [p for p in ANCH if u["text"].startswith(p)]; u["anchor"] = ANCH[pre[0]] if pre and u["line_first"] else None
        print(i, u["speaker"], round(u["dur"],2), u["text"][:40], flush=True)
    json.dump(units, open(f"{HERE}/units.json","w"), indent=1, ensure_ascii=False)
asyncio.run(main())
