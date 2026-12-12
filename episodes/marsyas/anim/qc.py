#!/usr/bin/env python3
"""QC tự động Marsyas -> ../qc.md (+ preview/marsyas-sheet.jpg, preview/qc-gate3.jpg). Phần tick thủ công đọc từ anim/qc-manual.md nếu có."""
import json, os, subprocess, sys, re
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
PV = '../preview'; OUT = f'{PV}/marsyas.mp4'
def sh(*a): return subprocess.run(a, capture_output=True, text=True)
pr = json.loads(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration,size:stream=codec_name,width,height,r_frame_rate,sample_rate,channels', '-of', 'json', OUT).stdout)
dur = float(pr['format']['duration']); size = int(pr['format']['size']) / 1e6
vs = [s for s in pr['streams'] if s.get('width')][0]; au = [s for s in pr['streams'] if not s.get('width')][0]
ln = sh('ffmpeg', '-nostats', '-i', OUT, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-vn', '-f', 'null', '-').stderr
m = json.loads(ln[ln.rindex('{'):ln.rindex('}') + 1]); lufs = float(m['input_i']); tp = float(m['input_tp'])
T = json.load(open('../audio/scenes-timing.json'))['scenes']
nsc = len(T)
# --- khác biệt khung liền kề trên video không phụ đề
w, h = 216, 384
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'video.mp4', '-vf', f'scale={w}:{h}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
df = np.abs(fr[1:] - fr[:-1]).mean(axis=(1, 2))      # df[i] = khung i -> i+1
bounds = []; acc = 0
for s in T:
    n = max(1, round((s['end'] - s['start']) * 30)); bounds.append((acc, acc + n)); acc += n
rows = []; freeze_total = 0; worst_freeze = 0
for i, (a, b) in enumerate(bounds):
    seg = df[a:b - 1] if b - 1 > a else np.array([0.0])
    # chuyển động: khung trong cảnh (không tính cắt giữa cảnh)
    run = 0; mx = 0
    for v in seg:
        run = run + 1 if v < 0.03 else 0; mx = max(mx, run)
    worst_freeze = max(worst_freeze, mx)
    med = float(np.median(seg)); pk = float(seg.max()); rows.append((i + 1, b - a, med, pk, pk / max(med, .05), mx))
jerk = sorted(rows, key=lambda r: -r[4])[:6]
# --- sheet 12 khung + khung Cổng 3
def grab(t):
    import io; return Image.open(io.BytesIO(subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', OUT, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout)).convert('RGB')
def sheet(ts, path, cols, sc=.26, labels=None):
    tw, th = int(1080 * sc), int(1920 * sc); rws = (len(ts) + cols - 1) // cols; S = Image.new('RGB', (tw * cols, th * rws))
    for k, t in enumerate(ts):
        im = grab(t).resize((tw, th), Image.LANCZOS); d = ImageDraw.Draw(im); d.rectangle([0, 0, 90, 18], fill=(0, 0, 0)); d.text((3, 3), (labels[k] if labels else f'{t:.1f}s'), fill=(255, 255, 0))
        S.paste(im, ((k % cols) * tw, (k // cols) * th))
    S.save(path, quality=88)
sheet([dur * (k + .5) / 12 for k in range(12)], f'{PV}/marsyas-sheet.jpg', 6)
sc = {s['scene']: s for s in T}
g3 = []; lb = []
for n, fs in ((24, (.1, .35, .6, .8, .95)), (34, (.2, .6, .95)), (35, (.15, .5, .9))):
    for f in fs: g3.append(sc[n]['start'] + (sc[n]['end'] - sc[n]['start']) * f); lb.append(f'c{n}@{f}')
sheet(g3, f'{PV}/qc-gate3.jpg', 6, labels=lb)
# --- ghi qc.md
L = []; ok = lambda b: 'DAT' if b else 'KHONG DAT'
L.append('# QC marsyas (tu dong boi anim/qc.py)\n')
L.append('| Muc | Gia tri | Ket qua |\n|---|---|---|')
L.append(f'| Thoi luong | {dur:.2f} s | {ok(55 <= dur <= 70)} (55-70) |')
L.append(f'| Kich thuoc / fps | {vs["width"]}x{vs["height"]} / {vs["r_frame_rate"]} | {ok(vs["width"] == 1080 and vs["height"] == 1920 and vs["r_frame_rate"] == "30/1")} |')
L.append(f'| Codec | {vs["codec_name"]} + {au["codec_name"]} | {ok(vs["codec_name"] == "h264" and au["codec_name"] == "aac")} |')
L.append(f'| Dung luong | {size:.1f} MB | {ok(size < 15)} (<15) |')
L.append(f'| LUFS file cuoi | {lufs:.1f} LUFS, true-peak {tp:.1f} dBTP | {ok(-15 <= lufs <= -13)} (-14 +-1) |')
L.append(f'| So canh | {nsc} | {ok(nsc == 36)} |')
L.append(f'| Doan dung im dai nhat (khung gan nhu y het) | {worst_freeze} khung | {ok(worst_freeze <= 5)} (<=5) |')
L.append(f'| Tong so khung video | {len(fr)} ({len(fr) / 30:.2f} s) | |\n')
L.append('Canh co ty le dinh/trung vi chenh lech khung lien ke cao nhat (de nghi xem; cat canh la binh thuong, da loai khung cat):\n')
L.append('| Canh | Khung | median diff | peak diff | peak/median | freeze max |\n|---|---|---|---|---|---|')
for r in jerk: L.append(f'| {r[0]} | {r[1]} | {r[2]:.2f} | {r[3]:.2f} | {r[4]:.1f} | {r[5]} |')
L.append('\nBang day du so khung/canh: ' + ', '.join(f'{r[0]}:{r[1]}' for r in rows) + '\n')
L.append('Khung xem: `preview/marsyas-sheet.jpg` (12 khung deu, co phu de), `preview/qc-gate3.jpg` (canh 24 x5, 34 x3, 35 x3).\n')
if os.path.exists('qc-manual.md'): L.append(open('qc-manual.md', encoding='utf-8').read())
open('../qc.md', 'w', encoding='utf-8').write('\n'.join(L)); print('\n'.join(L[:14]))
