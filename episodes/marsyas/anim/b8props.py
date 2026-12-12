"""Đạo cụ/hiệu ứng nhỏ dùng chung cho cảnh."""
import math, random, cairo
from b8core import *

class place:
    """with place(c,x,g,s,flip,shadow): vẽ nhân vật (gốc = bàn chân) tại (x,g) tỉ lệ s."""
    def __init__(self, c, x, g, s=1.0, flip=1, shadow=True, shw=170):
        self.c, self.x, self.g, self.s, self.flip, self.shadow, self.shw = c, x, g, s, flip, shadow, shw
    def __enter__(self):
        c = self.c
        if self.shadow:
            c.save(); c.translate(self.x + 50 * self.s, self.g + 6); c.scale(1, .12); c.arc(0, 0, self.shw * self.s * 1.6, 0, 6.3); c.restore(); c.set_source_rgba(0, 0, 0, .34); c.fill()
        c.save(); c.translate(self.x, self.g); c.scale(self.s * self.flip, self.s); return self
    def __exit__(self, *a): self.c.restore()

def flute_prop(c, x, y, ang=0.0, scale=1.0, t=0.0):
    """aulos hai ống nằm trên cỏ (có glint)."""
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(scale, scale)
    for k, off in enumerate((-16, 16)):
        cel(c, capsule(1, (-120, off), (120, off + 6), 13), WOOD, .65, sd=(3, 5), sh2=.5, rimw=3)
        for f in (-80, -20, 40, 90): c.new_path(); c.arc(f, off + 1, 3.4, 0, 6.3); c.set_source_rgba(*hexc(OUT)); c.fill()
        for f in (-100, 0, 80): pline(c, [(f, off - 12), (f, off + 12)], 3, hexc("#6a4420", .8))
    g = (math.sin(t * 4) * .5 + .5)
    c.new_path(); c.arc(-60 + 120 * ((t * .5) % 1), -18, 4, 0, 6.3); c.set_source_rgba(1, 1, .85, .8 * g); c.fill()
    c.restore()

def birds(c, t, x0=200, y0=700, n=9, dirn=1, spread=1.0, seed=2, size=1.0, a=.85):
    r = random.Random(seed)
    for i in range(n):
        ph = r.uniform(0, 6); sp = r.uniform(80, 150)
        x = x0 + dirn * (t * sp + r.uniform(-150, 150) * spread); y = y0 - t * r.uniform(30, 90) + r.uniform(-120, 120) * spread
        fl = math.sin(t * 9 + ph)
        c.save(); c.translate(x, y); c.scale(size * dirn, size)
        c.new_path(); c.move_to(-24, 0 - 14 * fl); c.curve_to(-10, -8 - 8 * fl, -4, -4, 0, 0); c.curve_to(4, -4, 10, -8 - 8 * fl, 24, 0 - 14 * fl)
        c.set_line_width(5); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_source_rgba(.05, .02, .06, a); c.stroke(); c.restore()

def wash(c, col, a, side='right', frac=0.7):
    if side == 'right': g = cairo.LinearGradient(W, 0, W * (1 - frac), 0)
    elif side == 'left': g = cairo.LinearGradient(0, 0, W * frac, 0)
    elif side == 'bottom': g = cairo.LinearGradient(0, H, 0, H * (1 - frac))
    else: g = cairo.LinearGradient(0, 0, 0, H * frac)
    g.add_color_stop_rgba(0, col[0], col[1], col[2], a); g.add_color_stop_rgba(1, col[0], col[1], col[2], 0)
    c.set_source(g); c.rectangle(0, 0, W, H); c.fill()

def vignette_col(c, col, a, inner=.35):
    rg = cairo.RadialGradient(540, 960, 1080 * inner, 540, 960, 1300); rg.add_color_stop_rgba(0, *col, 0); rg.add_color_stop_rgba(1, *col, a)
    c.set_source(rg); c.rectangle(0, 0, W, H); c.fill()

def smoke(c, t, col=(.6, .15, .12), n=14, seed=9, a=.18, rise=60):
    r = random.Random(seed)
    for i in range(n):
        x = r.uniform(-100, 1180) + math.sin(t * .5 + i) * 40; k = ((t * .12 * r.uniform(.6, 1.2) + r.random()) % 1)
        y = 1900 - k * (1500 + rise); rr = 70 + 140 * k
        c.new_path(); c.arc(x, y, rr, 0, 6.3); c.set_source_rgba(*col, a * math.sin(k * math.pi)); c.fill()

def drip(c, t, x, y0, y1, period=1.4, seed=0, col=(.75, .9, 1.0), size=1.0):
    k = ((t / period) + seed * .37) % 1.0
    if k < .8:
        yy = lerp(y0, y1, (k / .8) ** 2.0)
        c.save(); c.translate(x, yy); c.scale(size, size); c.move_to(0, -18); c.curve_to(8, -2, 8, 8, 0, 10); c.curve_to(-8, 8, -8, -2, 0, -18)
        c.set_source_rgba(*col, .85); c.fill(); c.restore()
    else:
        kk = (k - .8) / .2
        ring(c, x, y1 + 2, 6 + 60 * kk, .8 * (1 - kk), col=col)

def ring(c, x, y, rad, a, rx=1.0, ry=.28, col=(.8, .9, 1.0), lw=3):
    c.save(); c.translate(x, y); c.scale(rx, ry); c.arc(0, 0, max(rad, .1), 0, 6.3); c.restore(); c.set_source_rgba(*col, a); c.set_line_width(lw); c.stroke()

def mist(c, t, y0, y1, a=.16, col=(.7, .85, .95), n=8, seed=4):
    r = random.Random(seed)
    for i in range(n):
        x = (r.uniform(-300, 1300) + t * r.uniform(10, 26)) % 1600 - 260; y = r.uniform(y0, y1); w = r.uniform(300, 600); h = r.uniform(40, 90)
        g = cairo.RadialGradient(x, y, 5, x, y, w * .5); g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(1, *col, 0)
        c.save(); c.translate(0, y); c.scale(1, h / (w * .5)); c.translate(0, -y); c.set_source(g); c.rectangle(x - w, y - w, 2 * w, 2 * w); c.fill(); c.restore()

def light_shaft(c, x0, y0, x1, y1, wd, col, a):
    g = cairo.LinearGradient(x0, y0, x1, y1); g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(1, *col, 0)
    c.new_path(); c.move_to(x0 - wd * .2, y0); c.line_to(x0 + wd * .2, y0); c.line_to(x1 + wd, y1); c.line_to(x1 - wd, y1); c.close_path(); c.set_source(g); c.fill()
