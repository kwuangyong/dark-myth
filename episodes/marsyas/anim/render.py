#!/usr/bin/env python3
"""Dựng 36 cảnh Marsyas (pycairo -> ffmpeg).
  render.py --sheet [out.jpg] [--cols 9] [--scale .2] [--at .5] [--scenes 1,2,3]   contact sheet (mỗi cảnh 1 khung)
  render.py --scene N [--t giây] out.png                                          1 khung
  render.py --full out.mp4 [--timing ../audio/scenes-timing.json] [--scenes a-b]   dựng video (không âm thanh)
Timing: mặc định SHOT LIST; --timing nhận JSON: list [{"n":1,"start":0,"end":1.6},...] hoặc {"1":[0,1.6],...} hoặc list [[s,e],...]."""
import sys, os, json, math, argparse, subprocess, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cairo
from PIL import Image
from b8core import W, H, FPS
import scenes as S

def load_timing(path):
    if not path: return {i + 1: tuple(v) for i, v in enumerate(S.DEFAULT_TIMING)}
    j = json.load(open(path)); out = {}
    if isinstance(j, dict) and 'scenes' in j: j = j['scenes']
    if isinstance(j, dict):
        for k, v in j.items(): out[int(k)] = (float(v[0]), float(v[1])) if isinstance(v, (list, tuple)) else (float(v['start']), float(v['end']))
    else:
        for i, v in enumerate(j):
            if isinstance(v, dict): out[int(v.get('n', v.get('scene', i + 1)))] = (float(v['start']), float(v['end']))
            else: out[i + 1] = (float(v[0]), float(v[1]))
    return out

def parse_scenes(s, allv):
    if not s: return list(allv)
    r = []
    for p in s.split(','):
        if '-' in p: a, b = p.split('-'); r += list(range(int(a), int(b) + 1))
        else: r.append(int(p))
    return r

def frame_bytes(n, t, d, surf, ctx):
    ctx.save(); S.SCENE_FNS[n](ctx, t, d); ctx.restore(); surf.flush()

def new_ctx():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_antialias(cairo.ANTIALIAS_BEST); return s, c

def to_pil(s):
    return Image.frombuffer('RGBA', (W, H), bytes(s.get_data()), 'raw', 'BGRA', s.get_stride(), 1).convert('RGB')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sheet', nargs='?', const='sheet-36.jpg'); ap.add_argument('--scene', type=int); ap.add_argument('--t', type=float)
    ap.add_argument('--full'); ap.add_argument('--timing'); ap.add_argument('--scenes'); ap.add_argument('--cols', type=int, default=9)
    ap.add_argument('--scale', type=float, default=0.2); ap.add_argument('--at', type=float, default=.5); ap.add_argument('out', nargs='?')
    a = ap.parse_args(); T = load_timing(a.timing)
    if a.sheet:
        ids = parse_scenes(a.scenes, T.keys()); tw, th = int(W * a.scale), int(H * a.scale); rows = (len(ids) + a.cols - 1) // a.cols
        sheet = Image.new('RGB', (tw * a.cols, th * rows), (0, 0, 0)); s, c = new_ctx(); t0 = time.time()
        from PIL import ImageDraw
        for k, n in enumerate(ids):
            st, en = T[n]; d = en - st; frame_bytes(n, d * a.at, d, s, c)
            im = to_pil(s).resize((tw, th), Image.LANCZOS); dr = ImageDraw.Draw(im); dr.rectangle([0, 0, 40, 22], fill=(0, 0, 0)); dr.text((4, 4), str(n), fill=(255, 255, 0))
            sheet.paste(im, ((k % a.cols) * tw, (k // a.cols) * th))
        sheet.save(a.sheet, quality=88); print('sheet', a.sheet, f'{time.time() - t0:.1f}s'); return
    if a.scene:
        st, en = T[a.scene]; d = en - st; s, c = new_ctx(); frame_bytes(a.scene, a.t if a.t is not None else d / 2, d, s, c)
        to_pil(s).save(a.out or f'scene{a.scene}.png'); return
    if a.full:
        ids = parse_scenes(a.scenes, T.keys()); s, c = new_ctx()
        p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', a.full], stdin=subprocess.PIPE)
        t0 = time.time(); total = 0
        for n in ids:
            st, en = T[n]; nf = max(1, round((en - st) * FPS)); d = nf / FPS
            for i in range(nf):
                frame_bytes(n, i / FPS, d, s, c); p.stdin.write(bytes(s.get_data())); total += 1
            print(f'scene {n}: {nf} frames  ({time.time() - t0:.0f}s)', flush=True)
        p.stdin.close(); p.wait(); print('done', total, 'frames', f'{total / FPS:.1f}s video', f'{time.time() - t0:.0f}s render')

if __name__ == '__main__': main()
