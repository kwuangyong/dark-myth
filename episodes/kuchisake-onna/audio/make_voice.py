#!/usr/bin/env python3
"""kuchisake-onna voice: per-sentence clips. Narrator = edge-tts Christopher -10Hz +12% -> tools/voice_fx.sh deep.
Kuchisake (Aria, ~20% slower): -3st main + whisper layer +40ms + hiss/rasp layer + cold echo. Kid (Ana, slower): young trembling voice.
Mom (Jenny, slow whisper): dry whisper + faint Kuchisake layer. Parenthetical notes in script lines are NOT spoken.
Usage: python3 make_voice.py   (needs HTTPS_PROXY if behind a proxy)"""
import asyncio, json, os, re, subprocess
import numpy as np, edge_tts
HERE = os.path.dirname(os.path.abspath(__file__)); SCRIPT = os.path.join(HERE, "..", "script.md")
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..")); CL = f"{HERE}/clips"; os.makedirs(CL, exist_ok=True)
SR = 24000; PROXY = os.environ.get("HTTPS_PROXY")
VOICES = {"narrator": ("en-US-ChristopherNeural", "+12%", "-10Hz"),
          "kuchi": ("en-US-AriaNeural", "-10%", "-8Hz"),
          "kid": ("en-US-AnaNeural", "-20%", "+0Hz"),
          "mom": ("en-US-JennyNeural", "-24%", "-4Hz")}
# anchor (s) = earliest start of a line (shot start - ~0.2); key = text prefix
ANCH = {"Answer wrong": 0.35, "Japan": 3.0, "A Gifu": 4.5, "That dusk": 9.5, "Grandma's warning": 12.3, "Then a tall": 17.2,
        "Am I pretty?": 22.0, "Say no": 23.5, "Say yes, and": 25.0, "Even now": 28.3, "Say yes again": 29.4, "The kid ran,": 31.0,
        "Then the streetlights": 36.3, "And from": 39.8, "Cornered": 44.8, "Pomade": 47.2, "She flinched": 48.6,
        "The kid ran home": 54.4, "Safe": 56.6, "But Mom": 57.6, "Am I pretty... now": 60.0, "What would": 62.2}
items = []; started = False
for line in open(SCRIPT, encoding="utf-8"):
    if line.startswith("## STORY"): started = True
    if started and line.startswith(">"):
        raw = line.lstrip("> ").strip(); notes = " ".join(re.findall(r"\(([^)]*)\)", raw)).lower()
        body = re.sub(r"\([^)]*\)\s*", "", raw).replace("*", "").replace("…", "...").strip()
        quoted = body.startswith('"'); body = body.replace('"', "").strip()
        if not body: continue
        if quoted and "pretty... now" in body: spk = "mom"
        elif quoted and body.lower().startswith("pomade"): spk = "kid"
        elif quoted: spk = "kuchi"
        else: spk = "narrator"
        items.append((body, spk))
units = []
for t, spk in items:
    if spk in ("kuchi", "mom"): parts = [t]
    else: parts = [p for p in re.split(r"(?<=[.?!])\s+", t) if p]
    for k, p in enumerate(parts): units.append({"text": p, "speaker": spk, "line_first": k == 0, "rep": k if spk == "kid" else 0})
async def synth(text, spk):
    v, r, p = VOICES[spk]
    c = edge_tts.Communicate(text, v, rate=r, pitch=p, boundary="WordBoundary", proxy=PROXY)
    audio = b""; wb = []
    async for ch in c.stream():
        if ch["type"] == "audio": audio += ch["data"]
        elif ch["type"] == "WordBoundary": wb.append((ch["text"], ch["offset"]/1e7, (ch["offset"]+ch["duration"])/1e7))
    return audio, wb
def decode(b):
    p = subprocess.run(["ffmpeg","-v","error","-i","pipe:0","-f","f32le","-ac","1","-ar",str(SR),"pipe:1"], input=b, capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32)
def trim(x):
    idx = np.where(np.abs(x) > 0.01)[0]; s0 = max(idx[0]-int(.02*SR), 0)
    return x[s0: idx[-1]+int(.08*SR)], s0/SR
def wr(path, x):
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","pipe:0","-b:a","192k",path], input=x.tobytes(), check=True)
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
def ff(*args): subprocess.run(["ffmpeg","-v","error","-y",*args], check=True)
KUCHI = ("[{i}]rubberband=pitch=0.8409:formant=preserved,equalizer=f=120:t=q:w=1:g=3,acompressor=threshold=-22dB:ratio=4:makeup=4[k0];"
         "[{j}]rubberband=pitch=0.9439,highpass=f=2200,adelay=40:all=1,volume=0.9[k1];"
         "[{k}]highpass=f=5200,acrusher=bits=6:mix=0.35,equalizer=f=7500:t=q:w=1:g=7,adelay=22:all=1,volume=1.5[k2];")
def char_fx(spk, raw, out, rep):
    if spk == "narrator":
        subprocess.run(["bash", f"{ROOT}/tools/voice_fx.sh", raw, out, "deep"], check=True)
    elif spk == "kuchi":
        ff("-i", raw, "-filter_complex", "[0:a]aresample=48000,asplit=3[a][b][c];" + KUCHI.format(i="a", j="b", k="c") +
           "[k0][k1][k2]amix=inputs=3:normalize=0:duration=first,aecho=0.8:0.6:70|130:0.25|0.15,atempo=0.97,alimiter=limit=0.89", "-ar", "48000", out)
    elif spk == "mom":   # dry close whisper + faint Kuchisake layer (low, delayed, echoed)
        ff("-i", raw, "-filter_complex", "[0:a]aresample=48000,asplit=3[a][b][c];"
           "[a]rubberband=pitch=0.95,highpass=f=140,equalizer=f=6500:t=q:w=1:g=6,acompressor=threshold=-26dB:ratio=3:makeup=5[m0];"
           "[b]highpass=f=5000,acrusher=bits=7:mix=0.3,adelay=30:all=1,volume=1.0[m1];"
           "[c]rubberband=pitch=0.7937:formant=preserved,lowpass=f=3500,adelay=60:all=1,aecho=0.8:0.6:90|160:0.3|0.2,volume=0.4[m2];"
           "[m0][m1][m2]amix=inputs=3:normalize=0:duration=longest,volume=2.2,alimiter=limit=0.85", "-ar", "48000", out)
    else:  # kid: young, trembling; each repeat louder and slightly higher
        p = 1.10 + 0.04*rep; v = 2.0 + 0.5*rep
        ff("-i", raw, "-af", f"aresample=48000,rubberband=pitch={p},vibrato=f=7:d=0.18,highpass=f=170,equalizer=f=5500:t=q:w=1:g=4,"
           f"acompressor=threshold=-24dB:ratio=3:makeup=5,aecho=0.8:0.5:55:0.12,volume={v},alimiter=limit=0.85", "-ar", "48000", out)
async def main():
    for i, u in enumerate(units):
        raw = f"{CL}/u_{i:02d}_raw.mp3"; fx = f"{CL}/u_{i:02d}.wav"
        audio, wb = await synth(u["text"], u["speaker"])
        x, lead = trim(decode(audio)); wr(raw, x); char_fx(u["speaker"], raw, fx, u["rep"])
        k = dur(fx)/(len(x)/SR)
        u.update(file=os.path.basename(fx), dur=dur(fx),
                 words=[{"word": w, "start": max(b-lead, 0)*k, "end": max(e-lead, 0)*k} for w, b, e in wb])
        pre = [p for p in ANCH if u["text"].startswith(p)]
        u["anchor"] = ANCH[max(pre, key=len)] if pre and u["line_first"] else None
        print(i, u["speaker"], round(u["dur"], 2), u["text"][:40], flush=True)
    json.dump(units, open(f"{HERE}/units.json", "w"), indent=1, ensure_ascii=False)
asyncio.run(main())
