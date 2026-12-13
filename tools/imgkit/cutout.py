#!/usr/bin/env python3
"""Tách nền trắng của ảnh nhân vật/đạo cụ (flood-fill từ mép) -> PNG RGBA cắt sát bbox.
   python3 tools/imgkit/cutout.py IN_DIR OUT_DIR [prefix ...]   (mặc định: mọi ảnh không bắt đầu bằng 'bg-')"""
import sys, os, glob
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
pre = sys.argv[3:]
for f in sorted(glob.glob(os.path.join(src, '*.png'))):
    n = os.path.basename(f)
    if (pre and not any(n.startswith(p) for p in pre)) or (not pre and n.startswith('bg-')): continue
    a = np.asarray(Image.open(f).convert('RGB')).astype(int)
    lab, _ = ndi.label(a.min(axis=2) > 236)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ndi.binary_opening(~np.isin(lab, list(border)), iterations=1)
    alpha = ndi.gaussian_filter(fg.astype(float) * 255, 0.8).astype(np.uint8)
    out = Image.fromarray(np.dstack([a.astype(np.uint8), alpha]), 'RGBA')
    out = out.crop(out.getbbox())
    out.save(os.path.join(dst, n)); print(n, out.size)
