#!/usr/bin/env python3
"""make_odin_gate3_sheet.py VIDEO OUT.jpg - ~26 labelled frames (seconds) at the Gate-3 milestones of odin-aun."""
import subprocess, sys, os, tempfile
from PIL import Image, ImageDraw
v, out = sys.argv[1], sys.argv[2]
T = [0.5, 2.0, 3.2, 4.7, 26.5, 33.0, 38.5, 30.6, 41.7, 45.0, 47.5, 49.4, 53.0, 59.5, 63.7, 76.2, 77.3, 77.9, 78.9, 81.8, 85.5, 89.2, 91.9, 92.6, 94.0, 95.6, 99.5]
tw, th, cols = 270, 480, 9; rows = (len(T) + cols - 1) // cols; S = Image.new('RGB', (cols * tw, rows * th), (0, 0, 0)); d = tempfile.mkdtemp()
for i, t in enumerate(T):
    f = os.path.join(d, f'{i}.png'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', v, '-frames:v', '1', '-vf', f'scale={tw}:{th}', f], check=True)
    im = Image.open(f).convert('RGB'); dr = ImageDraw.Draw(im); dr.rectangle([0, 0, 52, 14], fill=(0, 0, 0)); dr.text((3, 2), f'{t:.1f}s', fill=(255, 255, 0)); S.paste(im, ((i % cols) * tw, (i // cols) * th))
S.save(out, quality=88)
