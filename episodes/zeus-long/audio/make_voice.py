#!/usr/bin/env python3
"""Đọc từng lời L01..L84 của script.md bằng Kokoro (giọng trầm, fx deep; L83 thì thầm) -> audio/lines/Lxx.wav + voice_lines.json
   python3 episodes/zeus-long/audio/make_voice.py [--speed 0.88]"""
import re, sys, json, subprocess, tempfile, argparse
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'tools'))
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
import tts_kokoro as T
ap = argparse.ArgumentParser(); ap.add_argument('--speed', type=float, default=1.10); ap.add_argument('--voice', default='bm_fable:0.6,am_michael:0.4'); a = ap.parse_args()
root = Path(__file__).resolve().parents[1]; out = Path(__file__).resolve().parent / 'lines'; out.mkdir(exist_ok=True)
CLEAR = 'aresample=48000,highpass=f=75,equalizer=f=140:t=q:w=1:g=-2,equalizer=f=2800:t=q:w=1.1:g=4,equalizer=f=6000:t=q:w=1.5:g=2,acompressor=threshold=-20dB:ratio=3:attack=10:release=150:makeup=4,alimiter=limit=0.9'
lines = {}
for l in (root / 'script.md').read_text(encoding='utf-8').splitlines():
    m = re.match(r'> \*\*L(\d+)\*\*\s*(.*)', l)
    if not m: continue
    raw = m.group(2); mode = 'deep'
    if re.match(r'\((thì thầm|im lặng)', raw):
        mode = 'whisper' if 'thì thầm' in raw else 'none'
    txt = re.sub(r'\(.*?\)', '', raw).replace('**', '').strip()   # bỏ chú thích nguồn/story trong ngoặc
    lines['L%02d' % int(m.group(1))] = (txt, mode)
cache = Path.home() / '.cache' / 'horror-short' / 'kokoro'
k = Kokoro(str(cache / 'kokoro-v1.0.onnx'), str(cache / 'voices-v1.0.bin')); voice = T.resolve_voice(k, a.voice)
fx = Path(__file__).resolve().parents[3] / 'tools' / 'voice_fx.sh'; meta = {}
for lid, (txt, mode) in lines.items():
    if mode == 'none' or not txt:
        meta[lid] = {'text': '', 'dur': 0, 'file': None}; continue
    audio, sr = k.create(txt, voice=voice, speed=a.speed * (0.9 if mode == 'whisper' else 1.0), lang='en-us')
    with tempfile.TemporaryDirectory() as td:
        raw = Path(td) / 'r.wav'; sf.write(str(raw), audio, sr)
        dst = out / (lid + '.wav')
        if mode == 'whisper': subprocess.run(['bash', str(fx), str(raw), str(dst), mode], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        else: subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af', CLEAR, '-ar', '48000', str(dst)], check=True)
    info = sf.info(str(dst)); meta[lid] = {'text': txt, 'dur': round(info.frames / info.samplerate, 3), 'file': 'lines/%s.wav' % lid}
    print(lid, meta[lid]['dur'], txt[:50], flush=True)
(Path(__file__).resolve().parent / 'voice_lines.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding='utf-8')
tot = sum(v['dur'] for v in meta.values()); print('total voice seconds', round(tot, 1), 'lines', len(meta))
