#!/usr/bin/env python3
"""Thumbnail 1280x720 từ ảnh Codex: python3 episodes/zeus-long/thumbnail/make_thumbs.py -> thumb-A.jpg, thumb-B.jpg"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance
R = Path(__file__).resolve().parents[1]; O = Path(__file__).resolve().parent; W, H = 1280, 720
FB = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
def font(sz): return ImageFont.truetype(FB, sz)
def bg(name, dark=0.0, glow=None):
    im = Image.open(R / 'assets' / (name + '.png')).convert('RGB').resize((W, H), Image.LANCZOS)
    if dark: im = ImageEnhance.Brightness(im).enhance(1 - dark)
    return im
def vignette(im, k=0.75):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m); d.ellipse((-W * .25, -H * .35, W * 1.25, H * 1.35), fill=255); m = m.filter(ImageFilter.GaussianBlur(120))
    dark = Image.new('RGB', (W, H), (0, 0, 0)); return Image.composite(im, Image.blend(im, dark, k), m)
def text(im, xy, s, sz, fill, stroke=12, anchor='la', shadow=True):
    d = ImageDraw.Draw(im); f = font(sz)
    if shadow: d.text((xy[0] + 8, xy[1] + 10), s, font=f, fill=(0, 0, 0), stroke_width=stroke, stroke_fill=(0, 0, 0), anchor=anchor)
    d.text(xy, s, font=f, fill=fill, stroke_width=stroke, stroke_fill=(10, 8, 12), anchor=anchor)
def paste_cut(im, name, h, xy, glow=(255, 190, 80)):
    c = Image.open(R / 'cut' / (name + '.png')).convert('RGBA'); w = int(c.width * h / c.height); c = c.resize((w, h), Image.LANCZOS)
    m = Image.new('L', (W, H), 0); m.paste(c.split()[3], xy); m = m.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * 0.85))
    out = im.convert('RGBA'); halo = Image.new('RGBA', (W, H), glow + (0,)); halo.putalpha(m); out.alpha_composite(halo)
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); g.paste(c, xy, c); out.alpha_composite(g); return out.convert('RGB')
WHITE, RED, GOLD = (255, 255, 255), (232, 32, 46), (255, 214, 90)
# A: Zeus giận + "HE SWALLOWED HIS OWN WIFE"
a = vignette(bg('bg-02-sky-storm', 0.25)); a = paste_cut(a, 'prop-14-lightning-fork', 560, (560, 40)) if False else a
a = paste_cut(a, 'zeus-18-angry-close', 760, (610, 0))
text(a, (50, 70), 'HE', 150, WHITE); text(a, (50, 215), 'SWALLOWED', 120, WHITE, stroke=11)
text(a, (50, 350), 'HIS OWN', 120, WHITE, stroke=11); text(a, (50, 480), 'WIFE', 190, RED, stroke=14)
a.save(O / 'thumb-A.jpg', quality=90)
# B: ánh sáng thoát ra từ đầu + câu hỏi
b = bg('scene-21-light-bursts', 0.0); b = vignette(b, 0.55)
text(b, (W // 2, 78), 'WHAT CAME OUT', 112, WHITE, stroke=11, anchor='mm'); text(b, (W // 2, 205), 'OF HIS HEAD?', 150, GOLD, stroke=13, anchor='mm')
text(b, (W // 2, 655), 'ZEUS SWALLOWED HIS WIFE', 62, WHITE, stroke=8, anchor='mm')
b.save(O / 'thumb-B.jpg', quality=90)
print('ok')
