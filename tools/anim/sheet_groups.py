#!/usr/bin/env python3
"""sheet_groups.py DIR OUTPREFIX [per=18] [cols=6] - contact sheets in groups, labelled with the time (s) in the file name."""
import sys, glob
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; per = int(sys.argv[3]) if len(sys.argv) > 3 else 18; cols = int(sys.argv[4]) if len(sys.argv) > 4 else 6
fs = sorted(glob.glob(d + '/*.png')); tw, th = 360, 640
for g in range(0, len(fs), per):
    part = fs[g:g + per]; rows = (len(part) + cols - 1) // cols; S = Image.new('RGB', (cols * tw, rows * th), (0, 0, 0))
    for i, f in enumerate(part):
        im = Image.open(f).convert('RGB').resize((tw, th)); dr = ImageDraw.Draw(im); lab = f.split('d_')[-1][:-4] + ' s  #' + str(g + i + 1); dr.rectangle([0, 0, 150, 16], fill=(0, 0, 0)); dr.text((4, 3), lab, fill=(255, 255, 0)); S.paste(im, ((i % cols) * tw, (i // cols) * th))
    S.save(f'{out}{g // per + 1}.jpg', quality=85)
