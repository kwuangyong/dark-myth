#!/usr/bin/env python3
"""la-llorona voice units. Narrator in make_voice.py is the OLD edge-tts draft, superseded by make_narrator_kokoro.py (Kokoro-82M 60% am_onyx + 40% bm_george, deep fx).
Llorona (multilayer es-MX-DaliaNeural: dry + -3st + -7st shadow + far echo/vibrato): "Oh, my children," / "Ay, mis hijos." / whisper "¿Dónde están?".
Also renders cry SFX clips (clips/cry_*.wav) used by make_music.py. Needs proxy: SSL_CERT_FILE=/root/.ccr/ca-bundle.crt, EDGE_PROXY=$HTTPS_PROXY.
Run: cd audio && export PYTHONPATH=../../../tools && python3 make_voice.py"""
import asyncio, json, os, re, subprocess
import numpy as np, soundfile as sf, edge_tts
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f"{HERE}/../../..")
CL = f"{HERE}/clips"; os.makedirs(CL, exist_ok=True)
PROXY = os.environ.get("EDGE_PROXY") or os.environ.get("HTTPS_PROXY")
SR = 48000
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)

async def tts(text, voice, rate, pitch, out_mp3):
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, proxy=PROXY, boundary="WordBoundary")
    words = []; audio = b""
    async for ch in c.stream():
        if ch["type"] == "audio": audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            words.append({"word": ch["text"], "start": ch["offset"]/1e7, "end": (ch["offset"]+ch["duration"])/1e7})
    open(out_mp3, "wb").write(audio); return words
def synth(*a):
    for k in range(4):
        try: return asyncio.run(tts(*a))
        except Exception as e: print("retry", e)
    raise SystemExit("edge-tts blocked / failed: report to Boss")
def trim_wav(mp3, wav, words):
    ff("-i", mp3, "-ac", "1", "-ar", str(SR), wav)
    x, s = sf.read(wav); idx = np.where(np.abs(x) > 0.01)[0]; a = max(idx[0]-int(.02*s), 0); b = idx[-1]+int(.06*s)
    sf.write(wav, x[a:b].astype(np.float32), s); t0 = a/s
    return [{"word": w["word"], "start": max(w["start"]-t0, 0), "end": max(w["end"]-t0, 0)} for w in words]
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))

# ---------- Llorona multilayer ----------
RB = "rubberband=pitch={p}:formant=preserved"
def llorona(text, name, mode):
    """mode: cry (near wail), far (distant/echoey), whisper"""
    rate, pitch = {"cry": ("-22%", "-4Hz"), "far": ("-22%", "-4Hz"), "whisper": ("-28%", "-6Hz")}[mode]
    mp3 = f"{CL}/{name}_raw.mp3"; w = synth(text, "es-MX-DaliaNeural", rate, pitch, mp3)
    base = f"{CL}/{name}_base.wav"; w = trim_wav(mp3, base, w)
    if mode == "whisper":
        fc = (f"[0:a]aresample=48000,highpass=f=140,equalizer=f=6500:t=q:w=1:g=6,volume=1.2,asplit=3[a][b][c];"
              f"[b]{RB.format(p=0.8409)},lowpass=f=3000,volume=0.55[b2];[c]{RB.format(p=0.7071)},lowpass=f=1800,volume=0.30,adelay=35[c2];"
              f"[a][b2][c2]amix=inputs=3:normalize=0,aecho=0.8:0.85:110|230|420:0.40|0.28|0.18,acompressor=threshold=-24dB:ratio=3:makeup=3,alimiter=limit=0.9")
    else:
        vib = "vibrato=f=5.5:d=0.22," if mode == "cry" else "vibrato=f=4.5:d=0.3,"
        far = ",lowpass=f=3200,aecho=0.8:0.9:180|360|620|900:0.55|0.4|0.3|0.2" if mode == "far" else ",aecho=0.8:0.8:90|240|480:0.35|0.25|0.15"
        fc = (f"[0:a]aresample=48000,{vib}highpass=f=150,asplit=3[a][b][c];"
              f"[b]{RB.format(p=0.8409)},lowpass=f=2800,volume=0.6[b2];[c]{RB.format(p=0.7071)},lowpass=f=1500,volume=0.35,adelay=40[c2];"
              f"[a][b2][c2]amix=inputs=3:normalize=0{far},acompressor=threshold=-22dB:ratio=3:makeup=2,alimiter=limit=0.9")
    out = f"{CL}/{name}.wav"; ff("-i", base, "-filter_complex", fc, "-ar", str(SR), out)
    return out, w

if __name__ == "__main__":
    items = []; started = False
    for line in open(f"{HERE}/../script.md", encoding="utf-8"):
        if line.startswith("## STORY"): started = True
        if line.startswith("### Đếm"): break
        if started and line.startswith(">"):
            raw = line.lstrip("> ").strip()
            raw = re.sub(r"\*\*\[[^\]]*\]\*\*", "", raw)
            whisper = raw.startswith("(whisper)")
            body = re.sub(r"\((?!whisper\))[^)]*\)\s*", "", raw).replace("(whisper)", "").replace("*", "").strip()
            body = body.replace("“", '"').replace("”", '"')
            if not body: continue
            if body.startswith('"Oh, my children,"'):
                items += [("Oh, my children,", "llorona_cry", "cry"), ('she cried, where shall I take you?', "narrator", "")]; continue
            if body.startswith("Everywhere"):
                items += [("Everywhere, the cry is the same:", "narrator", ""), ("Ay, mis hijos.", "llorona_cry", "cry")]; continue
            if whisper or body.startswith('"¿'):
                items.append((body.replace('"', ""), "llorona_whisper", "whisper")); continue
            items.append((body.replace('"', ""), "narrator", ""))
    units = []
    for t, spk, md in items:
        parts = [t] if spk != "narrator" else [p for p in re.split(r"(?<=[.?!])\s+", t) if p]
        for k, p in enumerate(parts): units.append({"text": p, "speaker": spk, "mode": md, "line_first": k == 0})
    for i, u in enumerate(units):
        fx = f"{CL}/u_{i:02d}.wav"
        if u["speaker"] == "narrator":
            mp3 = f"{CL}/u_{i:02d}.mp3"; w = synth(u["text"], "en-US-ChristopherNeural", "+12%", "-10Hz", mp3)
            raw = f"{CL}/u_{i:02d}_raw.wav"; w = trim_wav(mp3, raw, w)
            subprocess.run(["bash", f"{ROOT}/tools/voice_fx.sh", raw, fx, "deep"], check=True)
            u["words"] = [{"word": x["word"], "start": x["start"]/0.94, "end": x["end"]/0.94} for x in w]   # deep fx = atempo 0.94
        else:
            out, w = llorona(u["text"], f"u_{i:02d}_ll", u["mode"]); subprocess.run(["cp", out, fx], check=True); u["words"] = w
        u["dur"] = dur(fx); u["file"] = os.path.basename(fx); print(i, u["speaker"], u["text"][:50], round(u["dur"], 2), flush=True)
    # cry SFX clips for the music script
    for nm, txt, md in (("cry_far", "Ay, mis hijos.", "far"), ("cry_far2", "Ay, mis hijos.", "far"), ("name_whisper", "Ma-teo.", "whisper")):
        llorona(txt, nm, md)
    json.dump(units, open(f"{HERE}/units.json", "w"), indent=1, ensure_ascii=False)
